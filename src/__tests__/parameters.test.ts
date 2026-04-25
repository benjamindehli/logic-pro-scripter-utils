import { ParameterFactory } from "../parameters";

describe("ParameterFactory", () => {
    describe("linear", () => {
        it("should create a linear parameter with correct properties", () => {
            const param = ParameterFactory.linear("Test", 0, 100, 50, 100, "units");

            expect(param.name).toBe("Test");
            expect(param.type).toBe("lin");
            expect(param.minValue).toBe(0);
            expect(param.maxValue).toBe(100);
            expect(param.defaultValue).toBe(50);
            expect(param.numberOfSteps).toBe(100);
            expect(param.unit).toBe("units");
        });
    });

    describe("logarithmic", () => {
        it("should create a logarithmic parameter", () => {
            const param = ParameterFactory.logarithmic("Frequency", 20, 20000, 1000, 1000, "Hz");

            expect(param.name).toBe("Frequency");
            expect(param.type).toBe("log");
            expect(param.minValue).toBe(20);
            expect(param.maxValue).toBe(20000);
            expect(param.defaultValue).toBe(1000);
            expect(param.unit).toBe("Hz");
        });
    });

    describe("checkbox", () => {
        it("should create a checkbox parameter", () => {
            const param = ParameterFactory.checkbox("Enable", true);

            expect(param.name).toBe("Enable");
            expect(param.type).toBe("checkbox");
            expect(param.defaultValue).toBe(1);
        });

        it("should default to false", () => {
            const param = ParameterFactory.checkbox("Disable");

            expect(param.defaultValue).toBe(0);
        });
    });

    describe("menu", () => {
        it("should create a menu parameter", () => {
            const options = ["Option 1", "Option 2", "Option 3"];
            const param = ParameterFactory.menu("Choice", options, 1);

            expect(param.name).toBe("Choice");
            expect(param.type).toBe("menu");
            expect(param.valueStrings).toEqual(options);
            expect(param.defaultValue).toBe(1);
            expect(param.numberOfSteps).toBe(3);
        });
    });

    describe("indexed", () => {
        it("should create an indexed parameter", () => {
            const options = ["A", "B", "C"];
            const param = ParameterFactory.indexed("Letters", options, 2);

            expect(param.name).toBe("Letters");
            expect(param.type).toBe("indexed");
            expect(param.valueStrings).toEqual(options);
            expect(param.defaultValue).toBe(2);
        });
    });

    describe("preset parameters", () => {
        it("should create a gain parameter in dB", () => {
            const param = ParameterFactory.gainDB();

            expect(param.name).toBe("Gain");
            expect(param.type).toBe("lin");
            expect(param.minValue).toBe(-60);
            expect(param.maxValue).toBe(12);
            expect(param.defaultValue).toBe(0);
            expect(param.unit).toBe("dB");
        });

        it("should create a frequency parameter", () => {
            const param = ParameterFactory.frequency();

            expect(param.name).toBe("Frequency");
            expect(param.type).toBe("log");
            expect(param.minValue).toBe(20);
            expect(param.maxValue).toBe(20000);
            expect(param.unit).toBe("Hz");
        });

        it("should create a time parameter in milliseconds", () => {
            const param = ParameterFactory.timeMS();

            expect(param.name).toBe("Time");
            expect(param.type).toBe("lin");
            expect(param.unit).toBe("ms");
        });

        it("should create a percentage parameter", () => {
            const param = ParameterFactory.percentage();

            expect(param.name).toBe("Amount");
            expect(param.type).toBe("lin");
            expect(param.minValue).toBe(0);
            expect(param.maxValue).toBe(100);
            expect(param.unit).toBe("%");
        });

        it("should create a detune parameter in cents", () => {
            const param = ParameterFactory.detune();

            expect(param.name).toBe("Detune");
            expect(param.type).toBe("lin");
            expect(param.minValue).toBe(-100);
            expect(param.maxValue).toBe(100);
            expect(param.defaultValue).toBe(0);
            expect(param.unit).toBe("cents");
        });
    });
});
