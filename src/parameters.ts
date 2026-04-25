/**
 * Plugin parameter types supported by Logic Pro Scripter
 */
export type ParameterType =
    | "lin" // Linear parameter
    | "log" // Logarithmic parameter
    | "indexed" // Indexed/menu parameter
    | "checkbox" // Boolean parameter
    | "menu"; // Menu parameter

/**
 * Plugin parameter definition for PluginParameters array
 */
export interface PluginParameter {
    /**
     * Parameter display name
     */
    name: string;

    /**
     * Parameter type (lin, log, indexed, checkbox, menu)
     */
    type: ParameterType;

    /**
     * Minimum parameter value (for lin/log types)
     */
    minValue?: number;

    /**
     * Maximum parameter value (for lin/log types)
     */
    maxValue?: number;

    /**
     * Default parameter value
     */
    defaultValue?: number;

    /**
     * Number of steps for parameter resolution
     */
    numberOfSteps?: number;

    /**
     * Array of menu items (for indexed/menu types)
     */
    valueStrings?: string[];

    /**
     * Parameter unit display string
     */
    unit?: string;

    /**
     * Parameter unit display style
     */
    unitStyle?: string;
}

/**
 * Utility class for creating common parameter types
 */
export class ParameterFactory {
    /**
     * Create a linear parameter
     */
    static linear(name: string, minValue: number, maxValue: number, defaultValue: number, numberOfSteps?: number, unit?: string): PluginParameter {
        return {
            name,
            type: "lin",
            minValue,
            maxValue,
            defaultValue,
            numberOfSteps,
            unit
        };
    }

    /**
     * Create a logarithmic parameter
     */
    static logarithmic(
        name: string,
        minValue: number,
        maxValue: number,
        defaultValue: number,
        numberOfSteps?: number,
        unit?: string
    ): PluginParameter {
        return {
            name,
            type: "log",
            minValue,
            maxValue,
            defaultValue,
            numberOfSteps,
            unit
        };
    }

    /**
     * Create a checkbox/boolean parameter
     */
    static checkbox(name: string, defaultValue: boolean = false): PluginParameter {
        return {
            name,
            type: "checkbox",
            defaultValue: defaultValue ? 1 : 0
        };
    }

    /**
     * Create a menu parameter
     */
    static menu(name: string, options: string[], defaultIndex: number = 0): PluginParameter {
        return {
            name,
            type: "menu",
            valueStrings: options,
            defaultValue: defaultIndex,
            numberOfSteps: options.length
        };
    }

    /**
     * Create an indexed parameter
     */
    static indexed(name: string, options: string[], defaultIndex: number = 0): PluginParameter {
        return {
            name,
            type: "indexed",
            valueStrings: options,
            defaultValue: defaultIndex,
            numberOfSteps: options.length
        };
    }

    /**
     * Create a gain parameter in dB
     */
    static gainDB(name: string = "Gain", minValue: number = -60, maxValue: number = 12, defaultValue: number = 0): PluginParameter {
        return {
            name,
            type: "lin",
            minValue,
            maxValue,
            defaultValue,
            numberOfSteps: 144,
            unit: "dB"
        };
    }

    /**
     * Create a frequency parameter in Hz
     */
    static frequency(name: string = "Frequency", minValue: number = 20, maxValue: number = 20000, defaultValue: number = 1000): PluginParameter {
        return {
            name,
            type: "log",
            minValue,
            maxValue,
            defaultValue,
            numberOfSteps: 1000,
            unit: "Hz"
        };
    }

    /**
     * Create a time parameter in milliseconds
     */
    static timeMS(name: string = "Time", minValue: number = 0, maxValue: number = 1000, defaultValue: number = 100): PluginParameter {
        return {
            name,
            type: "lin",
            minValue,
            maxValue,
            defaultValue,
            numberOfSteps: 1000,
            unit: "ms"
        };
    }

    /**
     * Create a percentage parameter
     */
    static percentage(name: string = "Amount", defaultValue: number = 50): PluginParameter {
        return {
            name,
            type: "lin",
            minValue: 0,
            maxValue: 100,
            defaultValue,
            numberOfSteps: 100,
            unit: "%"
        };
    }

    /**
     * Create a detune parameter in cents
     */
    static detune(name: string = "Detune", defaultValue: number = 0): PluginParameter {
        return {
            name,
            type: "lin",
            minValue: -100,
            maxValue: 100,
            defaultValue,
            numberOfSteps: 200,
            unit: "cents"
        };
    }
}

/**
 * Common MIDI controller numbers
 */
export const MIDIControllers = {
    MODULATION: 1,
    BREATH_CONTROLLER: 2,
    FOOT_CONTROLLER: 4,
    PORTAMENTO_TIME: 5,
    DATA_ENTRY: 6,
    VOLUME: 7,
    BALANCE: 8,
    PAN: 10,
    EXPRESSION: 11,
    EFFECT_1: 12,
    EFFECT_2: 13,
    SUSTAIN_PEDAL: 64,
    PORTAMENTO: 65,
    SOSTENUTO: 66,
    SOFT_PEDAL: 67,
    LEGATO: 68,
    HOLD_2: 69,
    SOUND_VARIATION: 70,
    FILTER_RESONANCE: 71,
    RELEASE_TIME: 72,
    ATTACK_TIME: 73,
    FILTER_CUTOFF: 74,
    REVERB_SEND: 91,
    CHORUS_SEND: 93,
    ALL_SOUND_OFF: 120,
    RESET_ALL_CONTROLLERS: 121,
    ALL_NOTES_OFF: 123
} as const;

/**
 * Common MIDI note numbers for reference
 */
export const MIDINotes = {
    C_1: 0,
    C1: 12,
    C2: 24,
    C3: 36,
    C4: 48,
    C5: 60,
    C6: 72,
    C7: 84,
    C8: 96,
    CS_1: 1,
    CS1: 13,
    CS2: 25,
    CS3: 37,
    CS4: 49,
    CS5: 61,
    CS6: 73,
    CS7: 85,
    CS8: 97,
    D_1: 2,
    D1: 14,
    D2: 26,
    D3: 38,
    D4: 50,
    D5: 62,
    D6: 74,
    D7: 86,
    D8: 98,
    DS_1: 3,
    DS1: 15,
    DS2: 27,
    DS3: 39,
    DS4: 51,
    DS5: 63,
    DS6: 75,
    DS7: 87,
    DS8: 99,
    E_1: 4,
    E1: 16,
    E2: 28,
    E3: 40,
    E4: 52,
    E5: 64,
    E6: 76,
    E7: 88,
    E8: 100,
    F_1: 5,
    F1: 17,
    F2: 29,
    F3: 41,
    F4: 53,
    F5: 65,
    F6: 77,
    F7: 89,
    F8: 101,
    FS_1: 6,
    FS1: 18,
    FS2: 30,
    FS3: 42,
    FS4: 54,
    FS5: 66,
    FS6: 78,
    FS7: 90,
    FS8: 102,
    G_1: 7,
    G1: 19,
    G2: 31,
    G3: 43,
    G4: 55,
    G5: 67,
    G6: 79,
    G7: 91,
    G8: 103,
    GS_1: 8,
    GS1: 20,
    GS2: 32,
    GS3: 44,
    GS4: 56,
    GS5: 68,
    GS6: 80,
    GS7: 92,
    GS8: 104,
    A_1: 9,
    A1: 21,
    A2: 33,
    A3: 45,
    A4: 57,
    A5: 69,
    A6: 81,
    A7: 93,
    A8: 105,
    AS_1: 10,
    AS1: 22,
    AS2: 34,
    AS3: 46,
    AS4: 58,
    AS5: 70,
    AS6: 82,
    AS7: 94,
    AS8: 106,
    B_1: 11,
    B1: 23,
    B2: 35,
    B3: 47,
    B4: 59,
    B5: 71,
    B6: 83,
    B7: 95,
    B8: 107,

    // Aliases
    MIDDLE_C: 60, // C5 in Logic Pro (C4 in some other DAWs)
    A440: 69 // A5 (440 Hz)
} as const;
