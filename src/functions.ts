import { Event } from "./events";
import { PluginParameter } from "./parameters";
import { TimingInfo } from "./timing";

/**
 * Core Scripter function signatures and interfaces
 */

/**
 * Global variable that must be set to true to enable GetTimingInfo()
 */
export const NeedsTimingInfo: boolean = false;

/**
 * HandleMIDI function - Called for each incoming MIDI event
 * This function must be implemented to process MIDI events
 * @param event The incoming MIDI event
 */
export type HandleMIDIFunction = (event: Event) => void;

/**
 * ProcessMIDI function - Called once per process block
 * Used for timing-based processing that doesn't depend on individual MIDI events
 */
export type ProcessMIDIFunction = () => void;

/**
 * Reset function - Called when the plugin is reset
 * Use this to initialize or reset any plugin state
 */
export type ResetFunction = () => void;

/**
 * ParameterChanged function - Called when a plugin parameter is changed
 * @param param Parameter index (0-based)
 * @param value New parameter value
 */
export type ParameterChangedFunction = (param: number, value: number) => void;

/**
 * Get the current value of a plugin parameter
 * @param name Parameter name as defined in PluginParameters
 * @returns Current parameter value
 */
export declare function GetParameter(name: string): number;

/**
 * Set the value of a plugin parameter
 * @param name Parameter name as defined in PluginParameters
 * @param value New parameter value
 */
export declare function SetParameter(name: string, value: number): void;

/**
 * Get timing information from the host
 * Requires NeedsTimingInfo to be set to true
 * @returns TimingInfo object with current host timing state
 */
export declare function GetTimingInfo(): TimingInfo;

/**
 * Print a message to the plugin console
 * @param message Message to log
 */
export declare function Trace(message: any): void;

/**
 * Interface for Scripter plugin implementations
 */
export interface ScripterPlugin {
    /**
     * Handle incoming MIDI events (required for MIDI processing)
     */
    HandleMIDI?: HandleMIDIFunction;

    /**
     * Process MIDI on a per-block basis (optional)
     */
    ProcessMIDI?: ProcessMIDIFunction;

    /**
     * Reset plugin state (optional)
     */
    Reset?: ResetFunction;

    /**
     * Handle parameter changes (optional)
     */
    ParameterChanged?: ParameterChangedFunction;

    /**
     * Plugin parameters definition (optional)
     */
    PluginParameters?: PluginParameter[];

    /**
     * Enable timing info (optional, defaults to false)
     */
    NeedsTimingInfo?: boolean;
}

/**
 * Base class for creating Scripter plugins with TypeScript
 */
export abstract class ScripterBase implements ScripterPlugin {
    protected parameters: Map<string, number> = new Map();

    /**
     * Handle incoming MIDI events
     * Override this method to process MIDI events
     */
    HandleMIDI?(event: Event): void;

    /**
     * Process MIDI on a per-block basis
     * Override this method for timing-based processing
     */
    ProcessMIDI?(): void;

    /**
     * Reset plugin state
     * Override this method to initialize plugin state
     */
    Reset?(): void;

    /**
     * Handle parameter changes
     * Override this method to respond to parameter changes
     */
    ParameterChanged?(param: number, value: number): void;

    /**
     * Get parameter value by name
     */
    protected getParameter(name: string): number {
        return this.parameters.get(name) ?? 0;
    }

    /**
     * Set parameter value by name
     */
    protected setParameter(name: string, value: number): void {
        this.parameters.set(name, value);
    }
}
