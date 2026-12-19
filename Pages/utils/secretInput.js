// Fills a password-type field without the value appearing in Playwright
// reports or traces.
//
// page.fill() / locator.fill() put the typed value into the step title
// (e.g. `Fill "MyPassword"`) and into the trace, so anyone with the CI
// report artifact could read it. Here the value is only ever handed to the
// browser as the return value of an exposed function, which Playwright does
// not record. The step title shows `Fill <secret>` instead.

import { test } from '@playwright/test';

let counter = 0;

export async function fillSecret(page, selector, value) {
    await test.step(`Fill <secret> ${selector}`, async () => {
        const fnName = `__secretValue${++counter}`;
        await page.exposeFunction(fnName, () => value);

        await page.locator(selector).evaluate(async (el, name) => {
            el.value = await window[name]();
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        }, fnName);
    });
}
