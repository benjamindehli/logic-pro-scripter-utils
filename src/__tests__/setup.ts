// Declare global types for Logic Pro Scripter environment
declare global {
    var Trace: (message: any) => void;
    var GetParameter: (name: string) => number;
    var SetParameter: (name: string, value: number) => void;
    var GetTimingInfo: () => any;
    var NoteOn: any;
    var NoteOff: any;
}

// Mock global Scripter functions for testing
(globalThis as any).Trace = jest.fn((message: any) => {
    console.log(`[TRACE] ${message}`);
});

(globalThis as any).GetParameter = jest.fn((name: string) => {
    // Return default values for testing
    const defaults: { [key: string]: number } = {
        Detune: 0,
        Transpose: 0,
        Mix: 50,
        Scale: 0,
        Root: 0
    };
    return defaults[name] || 0;
});

(globalThis as any).SetParameter = jest.fn((name: string, value: number) => {
    // Mock implementation
});

(globalThis as any).GetTimingInfo = jest.fn(() => ({
    playing: true,
    blockStartBeat: 1,
    blockEndBeat: 1.25,
    blockLength: 0.25,
    tempo: 120,
    meterNumerator: 4,
    meterDenominator: 4,
    cycling: false,
    leftCycleBeat: 1,
    rightCycleBeat: 5
}));

// Mock constructors for MIDI events
(globalThis as any).NoteOn = class {
    pitch: number = 60;
    velocity: number = 90;
    channel: number = 1;

    send() {
        /* mock */
    }
    sendAfterMilliseconds(ms: number) {
        /* mock */
    }
    sendAtBeat(beat: number) {
        /* mock */
    }
    sendAfterBeats(beat: number) {
        /* mock */
    }
    trace() {
        /* mock */
    }
    toString() {
        return "NoteOn";
    }
};

(globalThis as any).NoteOff = class {
    pitch: number = 60;
    velocity: number = 0;
    channel: number = 1;

    send() {
        /* mock */
    }
    sendAfterMilliseconds(ms: number) {
        /* mock */
    }
    sendAtBeat(beat: number) {
        /* mock */
    }
    sendAfterBeats(beat: number) {
        /* mock */
    }
    trace() {
        /* mock */
    }
    toString() {
        return "NoteOff";
    }
};

// Export something to make this file a module (required for declare global)
export const TEST_SETUP_COMPLETE = true;
