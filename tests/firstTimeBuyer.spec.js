import { test, expect } from '@playwright/test';
import { UserRegistration } from '../Pages/userRegistration';
import { ProductDetailsPage } from '../Pages/productdetailspage';
import { ShoppingCartPage } from '../Pages/shoppingcartpage';
import { CheckOutPage } from '../Pages/checkoutcomponents/checkoutpage';
import { CommonLinks } from '../Pages/commonlinks';

// This test needs a brand-new user with NO saved address,
// so it does not use the shared worker session from fixtures/baseTest.js.
test.use({ storageState: { cookies: [], origins: [] } });

const newAddress = {
    firstName: 'Jane',
    lastName: 'Smith',
    country: 'Austria',
    city: 'Vienna',
    address1: 'Ringstrasse 10',
    zipPostalCode: '1010',
    phoneNumber: '0043 1 234 5678',
};

test('First-time buyer enters a new billing address during checkout', async ({ page }) => {

    const userRegistration = new UserRegistration(page);
    const productdetailspage = new ProductDetailsPage(page);
    const shoppingCartPage = new ShoppingCartPage(page);
    const checkOutPage = new CheckOutPage(page);
    const commonLinks = new CommonLinks(page);

    // Register a fresh user (no addresses yet)
    await page.goto('https://demowebshop.tricentis.com/register');
    await userRegistration.registerNewUserwithRandomData();
    await expect(page.getByText('Your registration completed')).toBeVisible();

    // Add an item and go to checkout
    await productdetailspage.addItemsToCart(commonLinks.categoriesLeftMenu.AvailableCategories.BOOKS, 'Fiction', 1);
    await page.waitForLoadState('networkidle');
    await commonLinks.topLevelLinks.clickShoppingCartLink();
    await page.locator(shoppingCartPage.termsOfServiceChkBox).click();
    await page.getByRole('button', { name: /^checkout$/i }).click();

    // Billing: no address book yet, so the new-address form is shown instead of the dropdown
    const billing = checkOutPage.billingAddress;
    await expect(billing.root).toBeVisible();
    await expect(billing.addressDropDown).toBeHidden();
    await expect(billing.newAddress.firstName).toBeVisible();

    await billing.fillNewAddress(newAddress);
    await checkOutPage.clickContinueButton(billing);

    // Shipping: the address just entered is now offered in the address book
    const shipping = checkOutPage.shippingAddress;
    await expect(shipping.root).toBeVisible();
    await expect(shipping.shippingAddressDropDownLabel).toBeVisible();
    await expect(shipping.root.locator('#shipping-address-select'))
        .toContainText(`${newAddress.firstName} ${newAddress.lastName}`);
    await checkOutPage.clickContinueButton(shipping);

    // Shipping method: keep the default
    await checkOutPage.clickContinueButton(checkOutPage.shippingMethod);

    // Payment: Cash on Delivery
    await checkOutPage.paymentMethod.selectPaymentMethod('Cash On Delivery');
    await checkOutPage.clickContinueButton(checkOutPage.paymentMethod);
    await expect(checkOutPage.paymentInformation.cashOnDeliveryPaymentInformation).toBeVisible();
    await checkOutPage.clickContinueButton(checkOutPage.paymentInformation);

    // Confirm: the new address is used for billing and shipping
    const confirmDetails = checkOutPage.confirmOrder.confirmOrderDetails;
    await expect(confirmDetails).toContainText(`${newAddress.firstName} ${newAddress.lastName}`);
    await expect(confirmDetails).toContainText(newAddress.address1);
    await expect(confirmDetails).toContainText('Cash On Delivery');

    await checkOutPage.confirmOrder.confirmOrderButton.click();
    const orderNumber = await checkOutPage.orderSuccesspage.validateAndExtractOrderNumber();
    expect(orderNumber).toBeTruthy();
});
