import { expect, test } from "vitest";
import { titleLength } from "./title";

test("measures the best split over two lines", () => {
  expect(titleLength("Severance")).toBe(9);
  expect(titleLength("House of the Dragon")).toBe(10);
});

test("keeps very short titles from growing without limit", () => {
  expect(titleLength("24")).toBe(6);
});
