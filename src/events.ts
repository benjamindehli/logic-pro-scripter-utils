/**
 * Base Event class for all MIDI events in Logic Pro Scripter
 */
export abstract class Event {
    /**
     * MIDI channel (1-16)
     */
    channel: number = 1;

    /**
     * Sets the articulation ID from 0–254
     */
    articulationID: number = 0;

    /**
     * Retrieves the event's exact beat position
     */
    readonly beatPos: number = 0;

    /**
     * Send the event immediately
     */
    send(): void {
        // Implementation will be provided by Logic Pro Scripter runtime
    }

    /**
     * Send the event after the specified milliseconds
     * @param ms Delay in milliseconds (can be integer or floating point)
     */
    sendAfterMilliseconds(ms: number): void {
        // Implementation will be provided by Logic Pro Scripter runtime
    }

    /**
     * Send the event at a specific beat in the host timeline
     * @param beat Beat position (floating point number)
     */
    sendAtBeat(beat: number): void {
        // Implementation will be provided by Logic Pro Scripter runtime
    }

    /**
     * Send the event after a delay in beats from current position
     * @param beat Delay in beats (floating point number)
     */
    sendAfterBeats(beat: number): void {
        // Implementation will be provided by Logic Pro Scripter runtime
    }

    /**
     * Print the event to the plugin console
     */
    trace(): void {
        // Implementation will be provided by Logic Pro Scripter runtime
    }

    /**
     * Returns a string representation of the event
     */
    toString(): string {
        return `${this.constructor.name} (ch: ${this.channel})`;
    }
}

/**
 * Note On MIDI event
 */
export class NoteOn extends Event {
    /**
     * MIDI pitch (1-127)
     */
    pitch: number;

    /**
     * MIDI velocity (0-127). A velocity of 0 is interpreted as note off
     */
    velocity: number;

    /**
     * Detune value in cents (-100 to +100)
     */
    detune?: number;

    constructor(pitch?: number, velocity?: number, channel?: number) {
        super();
        this.pitch = pitch ?? 60;
        this.velocity = velocity ?? 90;
        this.channel = channel ?? 1;
    }
}

/**
 * Note Off MIDI event
 */
export class NoteOff extends Event {
    /**
     * MIDI pitch (1-127)
     */
    pitch: number;

    /**
     * MIDI velocity (0-127)
     */
    velocity: number;

    constructor(pitch?: number, velocity?: number, channel?: number) {
        super();
        this.pitch = pitch ?? 60;
        this.velocity = velocity ?? 0;
        this.channel = channel ?? 1;
    }
}

/**
 * Generic Note event (base for NoteOn and NoteOff)
 */
export abstract class Note extends Event {
    /**
     * MIDI pitch (1-127)
     */
    pitch: number = 60;

    /**
     * MIDI velocity (0-127)
     */
    velocity: number = 90;

    /**
     * Detune value in cents (-100 to +100)
     */
    detune?: number;
}

/**
 * Polyphonic Pressure (Aftertouch) MIDI event
 */
export class PolyPressure extends Event {
    /**
     * MIDI pitch (1-127)
     */
    pitch: number;

    /**
     * Pressure value (0-127)
     */
    value: number;

    constructor(pitch?: number, value?: number, channel?: number) {
        super();
        this.pitch = pitch ?? 60;
        this.value = value ?? 64;
        this.channel = channel ?? 1;
    }
}

/**
 * Control Change MIDI event
 */
export class ControlChange extends Event {
    /**
     * Controller number (0-127)
     */
    number: number;

    /**
     * Controller value (0-127)
     */
    value: number;

    constructor(number?: number, value?: number, channel?: number) {
        super();
        this.number = number ?? 1;
        this.value = value ?? 64;
        this.channel = channel ?? 1;
    }
}

/**
 * Program Change MIDI event
 */
export class ProgramChange extends Event {
    /**
     * Program number (0-127)
     */
    number: number;

    constructor(number?: number, channel?: number) {
        super();
        this.number = number ?? 0;
        this.channel = channel ?? 1;
    }
}

/**
 * Channel Pressure (Channel Aftertouch) MIDI event
 */
export class ChannelPressure extends Event {
    /**
     * Aftertouch value (0-127)
     */
    value: number;

    constructor(value?: number, channel?: number) {
        super();
        this.value = value ?? 64;
        this.channel = channel ?? 1;
    }
}

/**
 * Pitch Bend MIDI event
 */
export class PitchBend extends Event {
    /**
     * 14-bit pitch bend value (-8192 to 8191). A value of 0 is center
     */
    value: number;

    constructor(value?: number, channel?: number) {
        super();
        this.value = value ?? 0;
        this.channel = channel ?? 1;
    }
}

/**
 * Target Event for creating user-definable MIDI CC messages or controlling plugin parameters
 */
export class TargetEvent extends Event {
    /**
     * Target name (string)
     */
    target: string;

    /**
     * Target value (floating point)
     */
    value: number;

    constructor(target?: string, value?: number) {
        super();
        this.target = target ?? "";
        this.value = value ?? 0;
    }
}

/**
 * Union type for all possible MIDI event types
 */
export type MIDIEvent = NoteOn | NoteOff | PolyPressure | ControlChange | ProgramChange | ChannelPressure | PitchBend | TargetEvent;

/**
 * Type guard to check if event is a Note event (NoteOn or NoteOff)
 */
export function isNote(event: Event): event is Note {
    return event instanceof NoteOn || event instanceof NoteOff;
}

/**
 * Type guard to check if event is a NoteOn event
 */
export function isNoteOn(event: Event): event is NoteOn {
    return event instanceof NoteOn;
}

/**
 * Type guard to check if event is a NoteOff event
 */
export function isNoteOff(event: Event): event is NoteOff {
    return event instanceof NoteOff;
}

/**
 * Type guard to check if event is a ControlChange event
 */
export function isControlChange(event: Event): event is ControlChange {
    return event instanceof ControlChange;
}
