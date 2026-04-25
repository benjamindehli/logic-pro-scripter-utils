/**
 * Trace and debugging utilities for Logic Pro Scripter
 */

/**
 * Trace level enumeration for controlling log verbosity
 */
export enum TraceLevel {
    ERROR = 0,
    WARNING = 1,
    INFO = 2,
    DEBUG = 3,
    VERBOSE = 4
}

/**
 * Enhanced Trace utility class with filtering and formatting
 */
export class TraceLogger {
    private static currentLevel: TraceLevel = TraceLevel.INFO;
    private static enabled: boolean = true;

    /**
     * Set the current trace level
     * @param level Minimum level to log
     */
    static setLevel(level: TraceLevel): void {
        this.currentLevel = level;
    }

    /**
     * Enable or disable all tracing
     * @param enabled Whether tracing is enabled
     */
    static setEnabled(enabled: boolean): void {
        this.enabled = enabled;
    }

    /**
     * Log an error message
     * @param message Message to log
     * @param data Additional data to log
     */
    static error(message: string, data?: any): void {
        this.log(TraceLevel.ERROR, "ERROR", message, data);
    }

    /**
     * Log a warning message
     * @param message Message to log
     * @param data Additional data to log
     */
    static warning(message: string, data?: any): void {
        this.log(TraceLevel.WARNING, "WARN", message, data);
    }

    /**
     * Log an info message
     * @param message Message to log
     * @param data Additional data to log
     */
    static info(message: string, data?: any): void {
        this.log(TraceLevel.INFO, "INFO", message, data);
    }

    /**
     * Log a debug message
     * @param message Message to log
     * @param data Additional data to log
     */
    static debug(message: string, data?: any): void {
        this.log(TraceLevel.DEBUG, "DEBUG", message, data);
    }

    /**
     * Log a verbose message
     * @param message Message to log
     * @param data Additional data to log
     */
    static verbose(message: string, data?: any): void {
        this.log(TraceLevel.VERBOSE, "VERBOSE", message, data);
    }

    /**
     * Internal logging method
     */
    private static log(level: TraceLevel, prefix: string, message: string, data?: any): void {
        if (!this.enabled || level > this.currentLevel) {
            return;
        }

        let logMessage = `[${prefix}] ${message}`;

        if (data !== undefined) {
            if (typeof data === "object") {
                logMessage += ` ${JSON.stringify(data)}`;
            } else {
                logMessage += ` ${data}`;
            }
        }

        // Use global Trace function if available, otherwise console.log
        if ((globalThis as any).Trace === undefined) {
            console.log(logMessage);
        } else {
            (globalThis as any).Trace(logMessage);
        }
    }

    /**
     * Log the current state of all plugin parameters
     * @param parameters Parameter values map or array
     */
    static logParameters(parameters: Map<string, number> | { [key: string]: number }): void {
        if (parameters instanceof Map) {
            const paramObj: { [key: string]: number } = {};
            parameters.forEach((value, key) => {
                paramObj[key] = value;
            });
            this.debug("Parameters", paramObj);
        } else {
            this.debug("Parameters", parameters);
        }
    }

    /**
     * Log timing information
     * @param timingInfo TimingInfo object
     */
    static logTimingInfo(timingInfo: any): void {
        const info = {
            playing: timingInfo.playing,
            tempo: timingInfo.tempo,
            timeSignature: `${timingInfo.meterNumerator}/${timingInfo.meterDenominator}`,
            blockStartBeat: timingInfo.blockStartBeat,
            cycling: timingInfo.cycling
        };
        this.debug("Timing Info", info);
    }
}

/**
 * MIDI Event logger for debugging event processing
 */
export class MIDIEventLogger {
    private static logAllEvents: boolean = false;
    private static readonly loggedEventTypes: Set<string> = new Set();
    private static maxEventsPerType: number = 100;
    private static readonly eventCounts: Map<string, number> = new Map();

    /**
     * Enable/disable logging of all MIDI events
     * @param enabled Whether to log all events
     */
    static setLogAllEvents(enabled: boolean): void {
        this.logAllEvents = enabled;
    }

    /**
     * Add an event type to be logged
     * @param eventType Event constructor name (e.g., 'NoteOn', 'ControlChange')
     */
    static addEventType(eventType: string): void {
        this.loggedEventTypes.add(eventType);
    }

    /**
     * Remove an event type from logging
     * @param eventType Event constructor name
     */
    static removeEventType(eventType: string): void {
        this.loggedEventTypes.delete(eventType);
    }

    /**
     * Set maximum number of events to log per type
     * @param max Maximum events per type
     */
    static setMaxEventsPerType(max: number): void {
        this.maxEventsPerType = max;
    }

    /**
     * Log a MIDI event if logging is enabled for its type
     * @param event MIDI event to log
     * @param context Additional context information
     */
    static logEvent(event: any, context?: string): void {
        const eventType = event.constructor.name;

        if (!this.logAllEvents && !this.loggedEventTypes.has(eventType)) {
            return;
        }

        // Check if we've exceeded the limit for this event type
        const currentCount = this.eventCounts.get(eventType) || 0;
        if (currentCount >= this.maxEventsPerType) {
            return;
        }

        this.eventCounts.set(eventType, currentCount + 1);

        let eventInfo: any = {
            type: eventType,
            channel: event.channel || "N/A"
        };

        // Add type-specific properties
        if (event.pitch !== undefined) eventInfo.pitch = event.pitch;
        if (event.velocity !== undefined) eventInfo.velocity = event.velocity;
        if (event.number !== undefined) eventInfo.number = event.number;
        if (event.value !== undefined) eventInfo.value = event.value;
        if (event.target !== undefined) eventInfo.target = event.target;

        if (context) {
            eventInfo.context = context;
        }

        TraceLogger.debug(`MIDI Event`, eventInfo);
    }

    /**
     * Reset event counters
     */
    static resetCounters(): void {
        this.eventCounts.clear();
    }

    /**
     * Get current event counts
     */
    static getEventCounts(): Map<string, number> {
        return new Map(this.eventCounts);
    }
}

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
    private static readonly timers: Map<string, number> = new Map();
    private static enabled: boolean = false;

    /**
     * Enable/disable performance monitoring
     * @param enabled Whether monitoring is enabled
     */
    static setEnabled(enabled: boolean): void {
        this.enabled = enabled;
    }

    /**
     * Start a performance timer
     * @param name Timer name
     */
    static startTimer(name: string): void {
        if (!this.enabled) return;
        this.timers.set(name, Date.now());
    }

    /**
     * End a performance timer and log the result
     * @param name Timer name
     */
    static endTimer(name: string): void {
        if (!this.enabled) return;

        const startTime = this.timers.get(name);
        if (startTime === undefined) {
            TraceLogger.warning(`Timer '${name}' was not started`);
            return;
        }

        const elapsed = Date.now() - startTime;
        this.timers.delete(name);

        TraceLogger.debug(`Performance: ${name} took ${elapsed}ms`);
    }

    /**
     * Measure the execution time of a function
     * @param name Measurement name
     * @param fn Function to measure
     * @returns Function result
     */
    static measure<T>(name: string, fn: () => T): T {
        this.startTimer(name);
        try {
            return fn();
        } finally {
            this.endTimer(name);
        }
    }
}

/**
 * Debug utilities for common Scripter debugging tasks
 */
export class DebugUtils {
    /**
     * Create a simple pass-through HandleMIDI for debugging
     * @param logEvents Whether to log events
     * @returns HandleMIDI function
     */
    static createDebugHandleMIDI(logEvents: boolean = true): (event: any) => void {
        return (event: any) => {
            if (logEvents) {
                MIDIEventLogger.logEvent(event, "Debug PassThrough");
            }
            event.send();
        };
    }

    /**
     * Create a HandleMIDI that filters and logs specific event types
     * @param eventTypes Array of event type names to log
     * @param passThrough Whether to pass events through
     * @returns HandleMIDI function
     */
    static createEventFilterDebugger(eventTypes: string[], passThrough: boolean = true): (event: any) => void {
        eventTypes.forEach((type) => MIDIEventLogger.addEventType(type));

        return (event: any) => {
            MIDIEventLogger.logEvent(event, "Filtered Debug");
            if (passThrough) {
                event.send();
            }
        };
    }

    /**
     * Log the current state of a Scripter plugin
     * @param plugin Plugin instance
     */
    static logPluginState(plugin: any): void {
        const state: any = {
            hasHandleMIDI: typeof plugin.HandleMIDI === "function",
            hasProcessMIDI: typeof plugin.ProcessMIDI === "function",
            hasReset: typeof plugin.Reset === "function",
            hasParameterChanged: typeof plugin.ParameterChanged === "function",
            needsTimingInfo: plugin.NeedsTimingInfo || false
        };

        if (plugin.PluginParameters) {
            state.parameterCount = plugin.PluginParameters.length;
            state.parameters = plugin.PluginParameters.map((p: any) => ({
                name: p.name,
                type: p.type,
                defaultValue: p.defaultValue
            }));
        }

        TraceLogger.info("Plugin State", state);
    }
}
