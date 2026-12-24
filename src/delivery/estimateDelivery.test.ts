import { describe, it, expect } from "vitest";
import {
  deliveryDaysFor,
  deliveryMessage,
  estimateDelivery,
  UnknownCityError,
} from "./estimateDelivery";

// Times are written in UTC. Iraq is UTC+3, so 09:00 UTC is 12:00 noon in Erbil.

describe("estimateDelivery", () => {
  it("knows the main cities", () => {
    expect(deliveryDaysFor("Erbil")).toBe(1);
    expect(deliveryDaysFor(" Basra ")).toBe(3);
  });

  it("delivers to Erbil the next day", () => {
    const mondayNoon = new Date("2026-11-16T09:00:00Z"); // Monday
    expect(deliveryMessage("Erbil", mondayNoon)).toBe("Arrives on Tuesday 17 November");
  });

  it("skips Friday", () => {
    const thursdayNoon = new Date("2026-11-19T09:00:00Z"); // Thursday
    // Erbil = 1 day. Friday is skipped, so Saturday.
    expect(estimateDelivery("Erbil", thursdayNoon).toISOString().slice(0, 10)).toBe(
      "2026-11-21"
    );
  });

  // ---------------------------------------------------------------
  // YOUR TESTS: add your three unusual inputs below.
  // Example ideas: a city spelled another way ("Sulaimani", "Hawler"),
  // a city that is not in the list, or an order placed late at night
  // in Erbil.
  // ---------------------------------------------------------------
  it.each(["Hilla", "", "   ", "constructor"])("rejects the unknown city %j", (city) => {
    expect(() => deliveryDaysFor(city)).toThrow(UnknownCityError);
    expect(() => estimateDelivery(city)).toThrow(UnknownCityError);
  });

  it("names the unknown city as typed", () => {
    expect(() => deliveryDaysFor(" HILLA ")).toThrow(" HILLA ");
    expect(() => estimateDelivery(" HILLA ")).toThrow(" HILLA ");
  });

  it.each([
    ["Erbil", 1],
    ["Duhok", 2],
    ["Sulaymaniyah", 2],
    ["Kirkuk", 2],
    ["Mosul", 2],
    ["Baghdad", 2],
    ["Basra", 3],
    ["Najaf", 3],
    ["Karbala", 3],
  ])("delivers to %s in %i day(s)", (city, days) => {
    expect(deliveryDaysFor(city)).toBe(days);
  });

  it.each(["Hilla", ""])("gives no delivery date at checkout for %j", (city) => {
    expect(deliveryMessage(city)).toBe(
      "We cannot give a delivery date for this city. Please check the spelling or contact support."
    );
  });

  it.each([
    ["Arbil", 1],
    ["Hewler", 1],
    ["Hawler", 1],
    ["Dohuk", 2],
    ["Dahuk", 2],
    ["Sulaimani", 2],
    ["Sulaimaniyah", 2],
    ["Slemani", 2],
    ["Basrah", 3],
    ["Kerbala", 3],
    [" HEWLER ", 1],
  ])("accepts the other spelling %j as %i day(s)", (city, days) => {
    expect(deliveryDaysFor(city)).toBe(days);
  });

  it("gives Hewler the same checkout text as Erbil", () => {
    const mondayNoon = new Date("2026-11-16T09:00:00Z"); // Monday
    expect(deliveryMessage("Hewler", mondayNoon)).toBe("Arrives on Tuesday 17 November");
  });

  it("does not guess from a similar spelling", () => {
    expect(() => deliveryDaysFor("Erbill")).toThrow(UnknownCityError);
  });

  it.todo("my unusual input 1");
  it.todo("my unusual input 2");
  it.todo("my unusual input 3");
});
