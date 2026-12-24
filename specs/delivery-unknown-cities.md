# Spec: no delivery promise for cities we do not serve

## Goal
Customers only see a delivery date for a city we deliver to. Today a customer in Hilla is promised 2 days, but we have no courier there. "Arbil" and "Hewler" also get 2 days, when Erbil takes 1.

## Context
- Code: `src/delivery/estimateDelivery.ts`. `DEFAULT_DAYS` is the guess we must remove.
- Follow the error pattern of `DiscountError` in `src/cart/applyDiscount.ts`.
- Decision: the nine cities in `DELIVERY_DAYS` are the only cities we serve.

## Behaviour
- `deliveryDaysFor` and `estimateDelivery` throw `UnknownCityError` for any other city, and for an empty one. The error message includes the city as typed.
- `deliveryMessage` does not throw for an unknown or empty city. It returns: "We cannot give a delivery date for this city. Please check the spelling or contact support."
- Other spellings give the same result as the main name, with any capital letters and with spaces around them:

| Customer types | City |
| --- | --- |
| Arbil, Hewler, Hawler | Erbil |
| Dohuk, Dahuk | Duhok |
| Sulaimani, Sulaimaniyah, Slemani | Sulaymaniyah |
| Basrah | Basra |
| Kerbala | Karbala |

- Examples: Hewler -> 1 day. Sulaimani -> 2 days. Hilla -> `UnknownCityError`.

## Limits
- Do not guess from similar spellings. Only the names above count.
- Do not change the delivery days, the Friday rule or how dates are calculated.
- Do not add packages or change other modules.
- Not in this task: city names in Arabic or Kurdish script.

## Acceptance criteria
- [ ] Every spelling in the table gives the same days as its city.
- [ ] Hilla, an empty text and "constructor" throw `UnknownCityError`.
- [ ] The checkout text for Hilla is the sentence above, with no date in it.
- [ ] `deliveryMessage("Hewler")` on Monday 16 November 2026 says "Arrives on Tuesday 17 November".
- [ ] All existing tests pass without changes.

## Checks
Run: `npm test && npx eslint . && npx tsc --noEmit`
