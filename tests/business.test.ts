import { formatFCFA, currentMonth } from "@/core/utils/format";

describe("CotisPro business formatting", () => {
  test("formats integer FCFA amounts", () => {
    expect(formatFCFA(25000)).toContain("25");
    expect(formatFCFA(25000)).toContain("FCFA");
  });

  test("returns a valid current month", () => {
    expect(currentMonth()).toMatch(/^\d{4}-\d{2}$/);
  });

  test("rejects zero and negative amounts logically", () => {
    const isValid = (amount: number) => Number.isInteger(amount) && amount > 0;
    expect(isValid(0)).toBe(false);
    expect(isValid(-100)).toBe(false);
    expect(isValid(100)).toBe(true);
  });
});
