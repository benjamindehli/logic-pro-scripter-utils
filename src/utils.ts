import { Event } from "./events";

/**
 * Utility functions for working with MIDI events and music theory
 */
export class MIDIUtils {
    /**
     * Convert MIDI note number to frequency in Hz
     * @param midiNote MIDI note number (0-127)
     * @returns Frequency in Hz
     */
    static midiNoteToFrequency(midiNote: number): number {
        return 440 * Math.pow(2, (midiNote - 69) / 12);
    }

    /**
     * Convert frequency to MIDI note number
     * @param frequency Frequency in Hz
     * @returns MIDI note number
     */
    static frequencyToMidiNote(frequency: number): number {
        return Math.round(69 + 12 * Math.log2(frequency / 440));
    }

    /**
     * Get note name from MIDI note number
     * @param midiNote MIDI note number (0-127)
     * @param includeOctave Whether to include octave number
     * @returns Note name (e.g., "C4", "F#5")
     */
    static midiNoteToName(midiNote: number, includeOctave: boolean = true): string {
        const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
        const noteName = noteNames[midiNote % 12];
        const octave = Math.floor(midiNote / 12) - 1;

        return includeOctave ? `${noteName}${octave}` : noteName;
    }

    /**
     * Get MIDI note number from note name
     * @param noteName Note name (e.g., "C4", "F#5")
     * @returns MIDI note number
     */
    static noteNameToMidi(noteName: string): number {
        const noteRegex = /([A-G])([#b]?)(\d+)/;
        const match = new RegExp(noteRegex).exec(noteName);

        if (!match) {
            throw new Error(`Invalid note name: ${noteName}`);
        }

        const [, note, accidental, octaveStr] = match;
        const octave = Number.parseInt(octaveStr, 10);

        const noteOffsets: { [key: string]: number } = {
            C: 0,
            D: 2,
            E: 4,
            F: 5,
            G: 7,
            A: 9,
            B: 11
        };

        let midiNote = (octave + 1) * 12 + noteOffsets[note];

        if (accidental === "#") {
            midiNote += 1;
        } else if (accidental === "b") {
            midiNote -= 1;
        }

        return midiNote;
    }

    /**
     * Transpose a MIDI note by semitones
     * @param midiNote Original MIDI note
     * @param semitones Number of semitones to transpose (can be negative)
     * @returns Transposed MIDI note (clamped to 0-127)
     */
    static transposeNote(midiNote: number, semitones: number): number {
        return Math.max(0, Math.min(127, midiNote + semitones));
    }

    /**
     * Get the interval in semitones between two MIDI notes
     * @param note1 First MIDI note
     * @param note2 Second MIDI note
     * @returns Interval in semitones
     */
    static getInterval(note1: number, note2: number): number {
        return note2 - note1;
    }

    /**
     * Check if a MIDI note is in a given scale
     * @param midiNote MIDI note to check
     * @param rootNote Root note of the scale
     * @param scalePattern Array of intervals defining the scale
     * @returns True if note is in scale
     */
    static isInScale(midiNote: number, rootNote: number, scalePattern: number[]): boolean {
        const normalizedNote = (midiNote - rootNote) % 12;
        const positiveNote = normalizedNote < 0 ? normalizedNote + 12 : normalizedNote;
        return scalePattern.includes(positiveNote);
    }

    /**
     * Convert velocity to a 0-1 range
     * @param velocity MIDI velocity (0-127)
     * @returns Normalized velocity (0-1)
     */
    static normalizeVelocity(velocity: number): number {
        return velocity / 127;
    }

    /**
     * Convert normalized velocity back to MIDI range
     * @param normalizedVelocity Velocity in 0-1 range
     * @returns MIDI velocity (0-127)
     */
    static denormalizeVelocity(normalizedVelocity: number): number {
        return Math.round(normalizedVelocity * 127);
    }

    /**
     * Apply velocity curve to modify velocity response
     * @param velocity Original velocity
     * @param curve Curve amount (-1 to 1, 0 = linear)
     * @returns Modified velocity
     */
    static applyVelocityCurve(velocity: number, curve: number): number {
        const normalized = this.normalizeVelocity(velocity);
        let curved: number;

        if (curve > 0) {
            // Exponential curve (harder)
            curved = Math.pow(normalized, 1 + curve * 2);
        } else if (curve < 0) {
            // Logarithmic curve (softer)
            curved = 1 - Math.pow(1 - normalized, 1 + Math.abs(curve) * 2);
        } else {
            // Linear (no change)
            curved = normalized;
        }

        return this.denormalizeVelocity(curved);
    }
}

/**
 * Common musical scales as interval patterns (semitones from root)
 */
export const Scales = {
    MAJOR: [0, 2, 4, 5, 7, 9, 11],
    MINOR: [0, 2, 3, 5, 7, 8, 10],
    NATURAL_MINOR: [0, 2, 3, 5, 7, 8, 10],
    HARMONIC_MINOR: [0, 2, 3, 5, 7, 8, 11],
    MELODIC_MINOR: [0, 2, 3, 5, 7, 9, 11],
    DORIAN: [0, 2, 3, 5, 7, 9, 10],
    PHRYGIAN: [0, 1, 3, 5, 7, 8, 10],
    LYDIAN: [0, 2, 4, 6, 7, 9, 11],
    MIXOLYDIAN: [0, 2, 4, 5, 7, 9, 10],
    LOCRIAN: [0, 1, 3, 5, 6, 8, 10],
    PENTATONIC_MAJOR: [0, 2, 4, 7, 9],
    PENTATONIC_MINOR: [0, 3, 5, 7, 10],
    BLUES: [0, 3, 5, 6, 7, 10],
    CHROMATIC: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
} as const;

/**
 * Common chord patterns as interval patterns (semitones from root)
 */
export const Chords = {
    MAJOR: [0, 4, 7],
    MINOR: [0, 3, 7],
    DIMINISHED: [0, 3, 6],
    AUGMENTED: [0, 4, 8],
    MAJOR_7: [0, 4, 7, 11],
    MINOR_7: [0, 3, 7, 10],
    DOMINANT_7: [0, 4, 7, 10],
    DIMINISHED_7: [0, 3, 6, 9],
    HALF_DIMINISHED_7: [0, 3, 6, 10],
    MAJOR_9: [0, 4, 7, 11, 14],
    MINOR_9: [0, 3, 7, 10, 14],
    SUSPENDED_2: [0, 2, 7],
    SUSPENDED_4: [0, 5, 7]
} as const;

/**
 * Helper class for creating and manipulating sequences of events
 */
export class EventSequencer {
    private events: Array<{ event: Event; time: number }> = [];

    /**
     * Add an event to the sequence
     * @param event MIDI event
     * @param time Time in beats when event should be sent
     */
    addEvent(event: Event, time: number): void {
        this.events.push({ event, time });
        // Keep events sorted by time
        this.events.sort((a, b) => a.time - b.time);
    }

    /**
     * Send all events in sequence relative to current time
     * @param startTime Beat position to start from
     */
    sendSequence(startTime: number = 0): void {
        this.events.forEach(({ event, time }) => {
            event.sendAtBeat(startTime + time);
        });
    }

    /**
     * Clear all events from the sequence
     */
    clear(): void {
        this.events = [];
    }

    /**
     * Get all events in the sequence
     */
    getEvents(): Array<{ event: Event; time: number }> {
        return [...this.events];
    }

    /**
     * Get the total length of the sequence in beats
     */
    getLength(): number {
        return this.events.length > 0 ? Math.max(...this.events.map((e) => e.time)) : 0;
    }
}

/**
 * Arpeggiator utility class
 */
export class Arpeggiator {
    private notes: number[] = [];
    private pattern: number[] = [0, 1, 2, 3]; // Default up pattern
    private currentStep = 0;

    /**
     * Set the chord/notes to arpeggiate
     * @param notes Array of MIDI note numbers
     */
    setNotes(notes: number[]): void {
        this.notes = [...notes].sort((a, b) => a - b);
        this.currentStep = 0;
    }

    /**
     * Set the arpeggio pattern
     * @param pattern Array of indices into the notes array
     */
    setPattern(pattern: number[]): void {
        this.pattern = [...pattern];
        this.currentStep = 0;
    }

    /**
     * Get the next note in the arpeggio
     * @returns MIDI note number or null if no notes set
     */
    getNextNote(): number | null {
        if (this.notes.length === 0) return null;

        const patternIndex = this.pattern[this.currentStep % this.pattern.length];
        const note = this.notes[patternIndex % this.notes.length];

        this.currentStep++;
        return note;
    }

    /**
     * Reset the arpeggiator to the beginning
     */
    reset(): void {
        this.currentStep = 0;
    }

    /**
     * Predefined arpeggio patterns
     */
    static readonly PATTERNS = {
        UP: [0, 1, 2, 3],
        DOWN: [3, 2, 1, 0],
        UP_DOWN: [0, 1, 2, 3, 2, 1],
        DOWN_UP: [3, 2, 1, 0, 1, 2],
        ALTERNATE: [0, 2, 1, 3],
        RANDOM: [] // Special case - will be handled by random selection
    } as const;
}
