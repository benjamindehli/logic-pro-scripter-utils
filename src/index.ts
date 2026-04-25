/**
 * Logic Pro Scripter Utils - TypeScript utilities and type definitions
 *
 * This package provides comprehensive TypeScript support for Logic Pro Scripter,
 * including type definitions, utility classes, and helper functions for MIDI processing.
 */

// Export all event types and utilities
export * from "./events";

// Export timing utilities
export * from "./timing";

// Export core function definitions and interfaces
export * from "./functions";

// Export parameter definitions and utilities
export * from "./parameters";

// Export MIDI and music utilities
export * from "./utils";

// Export trace and debugging utilities
export * from "./trace";

/**
 * Version information
 */
export const VERSION = "1.0.0";

/**
 * Quick start example templates
 */
export const Examples = {
    /**
     * Simple pass-through example
     */
    simplePassThrough: `
function HandleMIDI(event) {
    event.send();
}`,

    /**
     * Transpose and delay example
     */
    transposeAndDelay: `
function HandleMIDI(event) {
    event.send(); // Send original event
    if (event instanceof NoteOn) { // If it's a note on
        event.pitch += 12; // Transpose up one octave
        event.sendAfterMilliseconds(100); // Send after delay
    }
}`,

    /**
     * Detune example with parameters
     */
    detuneExample: `
function HandleMIDI(event) {
    if (event instanceof NoteOn) { // If it's a note on
        event.detune = GetParameter("Detune"); // Retrieve detune parameter value
    }
    event.send(); // Send detune value
}

var PluginParameters = [{
    name: "Detune", 
    type: "lin", 
    numberOfSteps: 200, 
    minValue: -100.0, 
    maxValue: 100.0, 
    defaultValue: 0
}];`,

    /**
     * Timing info example
     */
    timingInfoExample: `
var NeedsTimingInfo = true; // Needed for GetTimingInfo to work

function ProcessMIDI() {
    var info = GetTimingInfo(); // Get the timing info from the host
    if (info.playing) { // If the transport is playing
        Trace(info.blockStartBeat); // Print the beat position
    }
}`
} as const;

/**
 * Common plugin templates
 */
export const Templates = {
    /**
     * Basic MIDI processor template
     */
    basicProcessor: {
        needsTimingInfo: false,
        parameters: [],
        handleMIDI: "Simple pass-through processing",
        processMIDI: null,
        reset: null
    },

    /**
     * Arpeggiator template
     */
    arpeggiator: {
        needsTimingInfo: true,
        parameters: ["Rate (note divisions)", "Pattern (up/down/etc)", "Octave range", "Gate time"],
        handleMIDI: "Capture chord notes",
        processMIDI: "Generate arpeggio based on timing",
        reset: "Clear held notes"
    },

    /**
     * Chord generator template
     */
    chordGenerator: {
        needsTimingInfo: false,
        parameters: ["Chord type", "Inversion", "Voicing spread", "Velocity spread"],
        handleMIDI: "Generate chord from single note",
        processMIDI: null,
        reset: null
    },

    /**
     * Scale quantizer template
     */
    scaleQuantizer: {
        needsTimingInfo: false,
        parameters: ["Root note", "Scale type", "Quantize mode (nearest/up/down)"],
        handleMIDI: "Quantize notes to scale",
        processMIDI: null,
        reset: null
    }
} as const;

/**
 * Utility function to validate Logic Pro Scripter environment
 */
export function validateScripterEnvironment(): {
    isValid: boolean;
    missing: string[];
    warnings: string[];
} {
    const missing: string[] = [];
    const warnings: string[] = [];

    // Check for global functions
    if ((globalThis as any).GetParameter === undefined) missing.push("GetParameter");
    if ((globalThis as any).SetParameter === undefined) missing.push("SetParameter");
    if ((globalThis as any).GetTimingInfo === undefined) missing.push("GetTimingInfo");
    if ((globalThis as any).Trace === undefined) missing.push("Trace");

    // Check for event constructors
    if ((globalThis as any).NoteOn === undefined) missing.push("NoteOn");
    if ((globalThis as any).NoteOff === undefined) missing.push("NoteOff");
    if ((globalThis as any).ControlChange === undefined) missing.push("ControlChange");

    // Warnings for optional features
    if ((globalThis as any).ProcessMIDI === undefined) {
        warnings.push("ProcessMIDI not implemented - timing-based processing unavailable");
    }

    return {
        isValid: missing.length === 0,
        missing,
        warnings
    };
}
