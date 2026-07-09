const { addDays, daysRemaining } = require("../../src/utils/dateUtils");

describe("dateUtils", () => {
  test("addDays adds the given number of days", () => {
    const start = new Date("2026-01-01T00:00:00.000Z");
    const result = addDays(start, 5);
    expect(result.toISOString()).toBe("2026-01-06T00:00:00.000Z");
  });

  test("daysRemaining rounds up partial days", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const deadline = new Date("2026-01-03T01:00:00.000Z"); // 2 days + 1 hour
    expect(daysRemaining(deadline, now)).toBe(3);
  });

  test("daysRemaining is exactly N for a clean N-day gap", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const deadline = new Date("2026-01-04T00:00:00.000Z");
    expect(daysRemaining(deadline, now)).toBe(3);
  });

  test("daysRemaining clamps to 0 when deadline has passed", () => {
    const now = new Date("2026-01-10T00:00:00.000Z");
    const deadline = new Date("2026-01-01T00:00:00.000Z");
    expect(daysRemaining(deadline, now)).toBe(0);
  });
});
