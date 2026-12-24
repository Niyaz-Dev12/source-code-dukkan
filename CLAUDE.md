# Project rules
- Before you say you are done, run: npm test && npx eslint . && npx tsc --noEmit
- Test one folder: npx vitest run src/delivery
- Money is whole Iraqi dinars (IQD). Dates are UTC in code and tests; Iraq is UTC+3.
- Bad input throws a named error class, like DiscountError. Never return a guess.
- Add new tests under YOUR TESTS. Never change, skip or delete an existing test to make it pass.
- Never add a package or edit .github/ without asking.
- Change only the module in the spec. Report other bugs you see; do not fix them.
