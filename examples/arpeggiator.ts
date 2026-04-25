/**
 * Advanced Arpeggiator Example
 *
 * This demonstrates a more complex example using timing information,
 * the Arpeggiator class, and event sequencing.
 */

import { Event, NoteOff, NoteOn, isNoteOff, isNoteOn } from "../src/events";
import { GetParameter, GetTimingInfo } from "../src/functions";
import { Arpeggiator } from "../src/utils";
import { ParameterFactory } from "../src/parameters";
import { TimingInfo } from "../src/timing";
import { TraceLogger } from "../src/trace";

// Plugin parameters
const PluginParameters = [
    ParameterFactory.menu("Pattern", ["Up", "Down", "Up/Down", "Down/Up", "Random", "Alternate"], 0),
    ParameterFactory.menu("Rate", ["1/32", "1/16", "1/8", "1/4", "1/2", "1/1"], 2),
    ParameterFactory.linear("Gate", 10, 100, 80, 90, "%"),
    ParameterFactory.linear("Velocity", 1, 127, 90, 127),
    ParameterFactory.linear("Octaves", 1, 4, 1, 4),
    ParameterFactory.checkbox("Latch", false)
];

// Rate values in beats
const rateValues = [0.125, 0.25, 0.5, 1, 2, 4];

// Global state
const arpeggiator = new Arpeggiator();
const heldNotes = new Set<number>();
const latchedNotes = new Set<number>();
let nextArpTime = 0;
let currentArpNote: NoteOn | null = null;

/**
 * Handle incoming MIDI events
 */
function HandleMIDI(event: Event): void {
    if (isNoteOn(event)) {
        handleNoteOn(event);
    } else if (isNoteOff(event)) {
        handleNoteOff(event);
    } else {
        event.send();
    }
}

/**
 * Process MIDI on a timing basis
 */
function ProcessMIDI(): void {
    const timing = GetTimingInfo();

    if (!timing.playing) {
        return; // Don't arpeggiate when transport is stopped
    }

    const activeNotes = getActiveNotes();

    if (activeNotes.size === 0) {
        stopCurrentNote();
        return;
    }

    // Check if it's time for the next arpeggio note
    if (timing.blockStartBeat >= nextArpTime) {
        playNextArpNote(timing, activeNotes);
        scheduleNextNote(timing);
    }

    // Check if current note should be stopped (gate time)
    if (currentArpNote && shouldStopCurrentNote(timing)) {
        stopCurrentNote();
    }
}

/**
 * Handle Note On events
 */
function handleNoteOn(event: NoteOn): void {
    const isLatch = GetParameter("Latch") > 0.5;

    heldNotes.add(event.pitch);

    if (isLatch) {
        // In latch mode, toggle notes
        if (latchedNotes.has(event.pitch)) {
            latchedNotes.delete(event.pitch);
        } else {
            latchedNotes.add(event.pitch);
        }
    }

    updateArpeggiator();
    resetArpeggiatorTiming();

    TraceLogger.debug(`Note added: ${event.pitch}, Active notes: ${getActiveNotes().size}`);
}

/**
 * Handle Note Off events
 */
function handleNoteOff(event: NoteOff): void {
    const isLatch = GetParameter("Latch") > 0.5;

    heldNotes.delete(event.pitch);

    if (!isLatch) {
        // In non-latch mode, remove from active notes immediately
        updateArpeggiator();
    }

    // If no more held notes and not latched, stop arpeggiator
    if (heldNotes.size === 0 && !isLatch) {
        stopCurrentNote();
    }

    TraceLogger.debug(`Note removed: ${event.pitch}, Active notes: ${getActiveNotes().size}`);
}

/**
 * Get currently active notes (held + latched)
 */
function getActiveNotes(): Set<number> {
    const isLatch = GetParameter("Latch") > 0.5;

    if (isLatch) {
        return new Set([...Array.from(heldNotes), ...Array.from(latchedNotes)]);
    } else {
        return new Set(heldNotes);
    }
}

/**
 * Update arpeggiator with current notes and pattern
 */
function updateArpeggiator(): void {
    const activeNotes = Array.from(getActiveNotes()).sort((a, b) => a - b);

    // Expand notes across octaves if needed
    const octaves = GetParameter("Octaves");
    const expandedNotes: number[] = [];

    for (let octave = 0; octave < octaves; octave++) {
        activeNotes.forEach((note) => {
            expandedNotes.push(note + octave * 12);
        });
    }

    arpeggiator.setNotes(expandedNotes);

    // Set pattern
    const patternIndex = GetParameter("Pattern");
    const patterns = [
        [...Arpeggiator.PATTERNS.UP],
        [...Arpeggiator.PATTERNS.DOWN],
        [...Arpeggiator.PATTERNS.UP_DOWN],
        [...Arpeggiator.PATTERNS.DOWN_UP],
        [], // Random pattern - handled specially
        [...Arpeggiator.PATTERNS.ALTERNATE]
    ];

    if (patternIndex === 4) {
        // Random
        // Generate random pattern
        const randomPattern = Array.from({ length: expandedNotes.length }, (_, i) => i).sort(() => Math.random() - 0.5);
        arpeggiator.setPattern(randomPattern);
    } else {
        arpeggiator.setPattern(patterns[patternIndex]);
    }

    TraceLogger.debug(`Arpeggiator updated: ${expandedNotes.length} notes, pattern ${patternIndex}`);
}

/**
 * Play the next note in the arpeggio sequence
 */
function playNextArpNote(timing: TimingInfo, activeNotes: Set<number>): void {
    if (activeNotes.size === 0) return;

    const nextPitch = arpeggiator.getNextNote();
    if (nextPitch === null) return;

    // Stop any currently playing arp note
    stopCurrentNote();

    // Create and send new note
    currentArpNote = new NoteOn();
    currentArpNote.pitch = nextPitch;
    currentArpNote.velocity = GetParameter("Velocity");
    currentArpNote.channel = 1; // Could be parameterized

    currentArpNote.sendAtBeat(nextArpTime);

    TraceLogger.verbose(`Arp note: ${currentArpNote.pitch} at beat ${nextArpTime}`);
}

/**
 * Schedule the next arpeggio note
 */
function scheduleNextNote(timing: TimingInfo): void {
    const rateIndex = GetParameter("Rate");
    const noteDuration = rateValues[rateIndex];

    nextArpTime += noteDuration;

    // Keep arpeggiator in sync if we've fallen behind
    if (nextArpTime < timing.blockStartBeat) {
        nextArpTime = timing.blockStartBeat + noteDuration;
    }
}

/**
 * Check if current note should be stopped based on gate time
 */
function shouldStopCurrentNote(timing: TimingInfo): boolean {
    if (!currentArpNote) return false;

    const gate = GetParameter("Gate") / 100;
    const rateIndex = GetParameter("Rate");
    const noteDuration = rateValues[rateIndex];
    const noteOffTime = nextArpTime - noteDuration + noteDuration * gate;

    return timing.blockStartBeat >= noteOffTime;
}

/**
 * Stop the currently playing arpeggio note
 */
function stopCurrentNote(): void {
    if (currentArpNote) {
        const noteOff = new NoteOff();
        noteOff.pitch = currentArpNote.pitch;
        noteOff.velocity = 0;
        noteOff.channel = currentArpNote.channel;
        noteOff.send();

        currentArpNote = null;
    }
}

/**
 * Reset arpeggiator timing to current position
 */
function resetArpeggiatorTiming(): void {
    const timing = GetTimingInfo();
    if (timing.playing) {
        nextArpTime = timing.blockStartBeat;
    }
}

/**
 * Reset function
 */
function Reset(): void {
    heldNotes.clear();
    latchedNotes.clear();
    stopCurrentNote();
    arpeggiator.reset();
    nextArpTime = 0;

    TraceLogger.info("Arpeggiator reset");
}

/**
 * Parameter changed handler
 */
function ParameterChanged(param: number, value: number): void {
    const paramNames = ["Pattern", "Rate", "Gate", "Velocity", "Octaves", "Latch"];

    TraceLogger.debug(`Parameter changed: ${paramNames[param]} = ${value}`);

    // Update arpeggiator when pattern or octaves change
    if (param === 0 || param === 4) {
        // Pattern or Octaves
        updateArpeggiator();
    }

    // Clear latched notes when latch is disabled
    if (param === 5 && value < 0.5) {
        // Latch disabled
        latchedNotes.clear();
        updateArpeggiator();
    }
}

// Export for testing
export { HandleMIDI, ProcessMIDI, Reset, ParameterChanged, PluginParameters };
