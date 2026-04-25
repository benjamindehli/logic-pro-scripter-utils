import { Chords, MIDIUtils, Scales } from "../utils";

describe("MIDIUtils", () => {
    describe("midiNoteToFrequency", () => {
        it("should convert MIDI note 69 (A4) to 440 Hz", () => {
            expect(MIDIUtils.midiNoteToFrequency(69)).toBeCloseTo(440, 2);
        });

        it("should convert MIDI note 60 (C4) to ~261.63 Hz", () => {
            expect(MIDIUtils.midiNoteToFrequency(60)).toBeCloseTo(261.63, 2);
        });

        it("should convert MIDI note 72 (C5) to ~523.25 Hz", () => {
            expect(MIDIUtils.midiNoteToFrequency(72)).toBeCloseTo(523.25, 2);
        });
    });

    describe("frequencyToMidiNote", () => {
        it("should convert 440 Hz to MIDI note 69", () => {
            expect(MIDIUtils.frequencyToMidiNote(440)).toBe(69);
        });

        it("should convert ~261.63 Hz to MIDI note 60", () => {
            expect(MIDIUtils.frequencyToMidiNote(261.63)).toBe(60);
        });
    });

    describe("midiNoteToName", () => {
        it("should convert MIDI note 60 to C4", () => {
            expect(MIDIUtils.midiNoteToName(60)).toBe("C4");
        });

        it("should convert MIDI note 69 to A4", () => {
            expect(MIDIUtils.midiNoteToName(69)).toBe("A4");
        });

        it("should convert MIDI note 61 to C#4", () => {
            expect(MIDIUtils.midiNoteToName(61)).toBe("C#4");
        });

        it("should convert note without octave", () => {
            expect(MIDIUtils.midiNoteToName(60, false)).toBe("C");
        });
    });

    describe("noteNameToMidi", () => {
        it("should convert C4 to MIDI note 60", () => {
            expect(MIDIUtils.noteNameToMidi("C4")).toBe(60);
        });

        it("should convert A4 to MIDI note 69", () => {
            expect(MIDIUtils.noteNameToMidi("A4")).toBe(69);
        });

        it("should convert C#4 to MIDI note 61", () => {
            expect(MIDIUtils.noteNameToMidi("C#4")).toBe(61);
        });

        it("should convert Bb4 to MIDI note 70", () => {
            expect(MIDIUtils.noteNameToMidi("Bb4")).toBe(70);
        });

        it("should throw error for invalid note name", () => {
            expect(() => MIDIUtils.noteNameToMidi("invalid")).toThrow();
        });
    });

    describe("transposeNote", () => {
        it("should transpose up by an octave", () => {
            expect(MIDIUtils.transposeNote(60, 12)).toBe(72);
        });

        it("should transpose down by a fifth", () => {
            expect(MIDIUtils.transposeNote(67, -7)).toBe(60);
        });

        it("should clamp to valid MIDI range", () => {
            expect(MIDIUtils.transposeNote(120, 20)).toBe(127);
            expect(MIDIUtils.transposeNote(5, -10)).toBe(0);
        });
    });

    describe("getInterval", () => {
        it("should calculate interval between notes", () => {
            expect(MIDIUtils.getInterval(60, 67)).toBe(7); // C to G = perfect fifth
            expect(MIDIUtils.getInterval(60, 64)).toBe(4); // C to E = major third
            expect(MIDIUtils.getInterval(67, 60)).toBe(-7); // G to C = -perfect fifth
        });
    });

    describe("isInScale", () => {
        it("should identify notes in C major scale", () => {
            expect(MIDIUtils.isInScale(60, 60, Scales.MAJOR)).toBe(true); // C
            expect(MIDIUtils.isInScale(64, 60, Scales.MAJOR)).toBe(true); // E
            expect(MIDIUtils.isInScale(67, 60, Scales.MAJOR)).toBe(true); // G
            expect(MIDIUtils.isInScale(61, 60, Scales.MAJOR)).toBe(false); // C#
        });

        it("should identify notes in A minor scale", () => {
            expect(MIDIUtils.isInScale(69, 69, Scales.MINOR)).toBe(true); // A
            expect(MIDIUtils.isInScale(72, 69, Scales.MINOR)).toBe(true); // C
            expect(MIDIUtils.isInScale(76, 69, Scales.MINOR)).toBe(true); // E
            expect(MIDIUtils.isInScale(70, 69, Scales.MINOR)).toBe(false); // A#
        });
    });

    describe("velocity utilities", () => {
        it("should normalize velocity correctly", () => {
            expect(MIDIUtils.normalizeVelocity(0)).toBe(0);
            expect(MIDIUtils.normalizeVelocity(127)).toBe(1);
            expect(MIDIUtils.normalizeVelocity(64)).toBeCloseTo(0.504, 3);
        });

        it("should denormalize velocity correctly", () => {
            expect(MIDIUtils.denormalizeVelocity(0)).toBe(0);
            expect(MIDIUtils.denormalizeVelocity(1)).toBe(127);
            expect(MIDIUtils.denormalizeVelocity(0.5)).toBe(64);
        });

        it("should apply velocity curves", () => {
            const original = 64;
            const linear = MIDIUtils.applyVelocityCurve(original, 0);
            const harder = MIDIUtils.applyVelocityCurve(original, 0.5);
            const softer = MIDIUtils.applyVelocityCurve(original, -0.5);

            expect(linear).toBe(original);
            expect(harder).toBeLessThan(original);
            expect(softer).toBeGreaterThan(original);
        });
    });
});

describe("Musical constants", () => {
    describe("Scales", () => {
        it("should have correct major scale intervals", () => {
            expect(Scales.MAJOR).toEqual([0, 2, 4, 5, 7, 9, 11]);
        });

        it("should have correct minor scale intervals", () => {
            expect(Scales.MINOR).toEqual([0, 2, 3, 5, 7, 8, 10]);
        });

        it("should have correct pentatonic major intervals", () => {
            expect(Scales.PENTATONIC_MAJOR).toEqual([0, 2, 4, 7, 9]);
        });
    });

    describe("Chords", () => {
        it("should have correct major chord intervals", () => {
            expect(Chords.MAJOR).toEqual([0, 4, 7]);
        });

        it("should have correct minor chord intervals", () => {
            expect(Chords.MINOR).toEqual([0, 3, 7]);
        });

        it("should have correct major 7th chord intervals", () => {
            expect(Chords.MAJOR_7).toEqual([0, 4, 7, 11]);
        });
    });
});
