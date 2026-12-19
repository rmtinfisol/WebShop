import { test as base, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { UserRegistration } from '../Pages/userRegistration';
import { Addresses } from '../Pages/addresses';

export { expect };

export const test = base.extend({
  // Every test gets the logged-in session that belongs to its worker
  storageState: ({ workerStorageState }, use) => use(workerStorageState),

  // Runs once per worker: register a fresh user, add one address, and save that session
  workerStorageState: [async ({ browser }, use) => {
    const id = test.info().parallelIndex;
    const fileName = path.resolve(test.info().project.outputDir, `.auth/${id}.json`);

    if (fs.existsSync(fileName)) {
      await use(fileName);
      return;
    }

    const page = await browser.newPage({ storageState: undefined });
    await page.goto('https://demowebshop.tricentis.com/register');
    const userRegistration = new UserRegistration(page);
    await userRegistration.registerNewUserwithRandomData();
    await expect(page.getByText('Your registration completed')).toBeVisible();

    // Give the user a saved address so checkout shows the address-book dropdown
    const addresses = new Addresses(page);
    await page.goto('https://demowebshop.tricentis.com/customer/addresses');
    await page.locator(addresses.addNewAddressButton).click();
    await addresses.enterNewOrUpdateExistingAddress(addresses.addressData);
    await expect(page.locator(addresses.addressList)).toHaveCount(1);

    await page.context().storageState({ path: fileName });
    await page.close();
    await use(fileName);
  }, { scope: 'worker' }],
});