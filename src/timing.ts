/**
 * TimingInfo object containing timing information from Logic Pro host
 */
export interface TimingInfo {
    /**
     * Boolean indicating if the host transport is running
     */
    readonly playing: boolean;

    /**
     * Beat position at the start of the process block (floating point)
     */
    readonly blockStartBeat: number;

    /**
     * Beat position at the end of the process block (floating point)
     */
    readonly blockEndBeat: number;

    /**
     * Length of the process block in beats (floating point)
     */
    readonly blockLength: number;

    /**
     * Current host tempo (floating point)
     */
    readonly tempo: number;

    /**
     * Host meter numerator (integer)
     */
    readonly meterNumerator: number;

    /**
     * Host meter denominator (integer)
     */
    readonly meterDenominator: number;

    /**
     * Boolean indicating if the host transport is cycling
     */
    readonly cycling: boolean;

    /**
     * Beat position at the start of the cycle range (floating point)
     */
    readonly leftCycleBeat: number;

    /**
     * Beat position at the end of the cycle range (floating point)
     */
    readonly rightCycleBeat: number;
}

/**
 * Utility functions for working with timing information
 */
export class TimingUtils {
    /**
     * Calculate the time signature as a string (e.g., "4/4")
     */
    static getTimeSignature(timingInfo: TimingInfo): string {
        return `${timingInfo.meterNumerator}/${timingInfo.meterDenominator}`;
    }

    /**
     * Calculate beats per minute from tempo
     */
    static getBPM(timingInfo: TimingInfo): number {
        return timingInfo.tempo;
    }

    /**
     * Check if transport is currently playing
     */
    static isPlaying(timingInfo: TimingInfo): boolean {
        return timingInfo.playing;
    }

    /**
     * Check if transport is currently cycling
     */
    static isCycling(timingInfo: TimingInfo): boolean {
        return timingInfo.cycling;
    }

    /**
     * Get the current cycle length in beats
     */
    static getCycleLength(timingInfo: TimingInfo): number {
        return timingInfo.rightCycleBeat - timingInfo.leftCycleBeat;
    }

    /**
     * Convert beat position to bar and beat
     */
    static beatToBarBeat(beatPosition: number, timingInfo: TimingInfo): { bar: number; beat: number } {
        const beatsPerBar = timingInfo.meterNumerator;
        const bar = Math.floor(beatPosition / beatsPerBar) + 1;
        const beat = (beatPosition % beatsPerBar) + 1;
        return { bar, beat };
    }

    /**
     * Convert bar and beat to absolute beat position
     */
    static barBeatToBeat(bar: number, beat: number, timingInfo: TimingInfo): number {
        const beatsPerBar = timingInfo.meterNumerator;
        return (bar - 1) * beatsPerBar + (beat - 1);
    }
}
