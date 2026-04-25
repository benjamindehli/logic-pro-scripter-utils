/**
 * Simple Chord Generator Example
 *
 * This script demonstrates how to use the logic-pro-scripter-utils library
 * to create a chord generator that turns single notes into chords.
 */

import { Chords, MIDIUtils } from "../src/utils";
import { Event, NoteOff, NoteOn, isNoteOff, isNoteOn } from "../src/events";
import { GetParameter } from "../src/functions";
import { ParameterFactory } from "../src/parameters";
import { TraceLogger } from "../src/trace";

// Define plugin parameters using the ParameterFactory
const PluginParameters = [
    ParameterFactory.menu("Chord Type", ["Major", "Minor", "Diminished", "Augmented", "Major 7", "Minor 7", "Dominant 7"], 0),
    ParameterFactory.linear("Spread", 1, 4, 1, 4),
    ParameterFactory.percentage("Velocity Spread", 20),
    ParameterFactory.checkbox("Invert Bass", false)
];

// Map parameter indices to chord types
const chordTypes = [Chords.MAJOR, Chords.MINOR, Chords.DIMINISHED, Chords.AUGMENTED, Chords.MAJOR_7, Chords.MINOR_7, Chords.DOMINANT_7];

/**
 * Main MIDI processing function
 */
function HandleMIDI(event: Event): void {
    if (isNoteOn(event)) {
        handleNoteOn(event);
    } else if (isNoteOff(event)) {
        handleNoteOff(event);
    } else {
        // Pass through all other events unchanged
        event.send();
    }
}

/**
 * Process incoming Note On events
 */
function handleNoteOn(event: NoteOn): void {
    // Get current parameter values
    const chordTypeIndex = GetParameter("Chord Type");
    const spread = GetParameter("Spread");
    const velocitySpread = GetParameter("Velocity Spread");
    const invertBass = GetParameter("Invert Bass") > 0.5;

    // Get the selected chord intervals
    const chordIntervals = chordTypes[chordTypeIndex];

    // Send the original note first
    event.send();

    // Generate chord tones
    chordIntervals.forEach((interval, index) => {
        if (index === 0) return; // Skip root note (already sent)

        const chordNote = new NoteOn();
        chordNote.channel = event.channel;

        // Calculate pitch with octave spreading
        let pitch = event.pitch + interval;
        if (spread > 1) {
            const octaveOffset = Math.floor(index / 3) * 12 * (spread - 1);
            pitch += octaveOffset;
        }

        // Invert bass note if enabled
        if (invertBass && index === 1) {
            pitch -= 12; // Move down an octave
        }

        chordNote.pitch = MIDIUtils.transposeNote(pitch, 0); // Clamp to valid range

        // Calculate velocity with spread
        const velocityVariation = (velocitySpread / 100) * (Math.random() - 0.5) * 2;
        const newVelocity = event.velocity * (1 + velocityVariation * (index / chordIntervals.length));
        chordNote.velocity = Math.max(1, Math.min(127, Math.round(newVelocity)));

        // Send the chord tone
        chordNote.send();

        TraceLogger.debug(`Generated chord tone: ${MIDIUtils.midiNoteToName(chordNote.pitch)} (vel: ${chordNote.velocity})`);
    });

    TraceLogger.info(`Generated ${chordIntervals.length - 1} chord tones for ${MIDIUtils.midiNoteToName(event.pitch)}`);
}

/**
 * Process incoming Note Off events
 */
function handleNoteOff(event: NoteOff): void {
    // Get current parameters (same as Note On for consistency)
    const chordTypeIndex = GetParameter("Chord Type");
    const spread = GetParameter("Spread");
    const invertBass = GetParameter("Invert Bass") > 0.5;

    const chordIntervals = chordTypes[chordTypeIndex];

    // Send original note off
    event.send();

    // Send note offs for all chord tones
    chordIntervals.forEach((interval, index) => {
        if (index === 0) return; // Skip root note

        const chordNoteOff = new NoteOff();
        chordNoteOff.channel = event.channel;
        chordNoteOff.velocity = event.velocity;

        // Calculate the same pitch as we did for Note On
        let pitch = event.pitch + interval;
        if (spread > 1) {
            const octaveOffset = Math.floor(index / 3) * 12 * (spread - 1);
            pitch += octaveOffset;
        }

        if (invertBass && index === 1) {
            pitch -= 12;
        }

        chordNoteOff.pitch = MIDIUtils.transposeNote(pitch, 0);
        chordNoteOff.send();
    });
}

/**
 * Reset function (optional)
 */
function Reset(): void {
    TraceLogger.info("Chord Generator reset");
}

// Export for testing
export { HandleMIDI, Reset, PluginParameters };
