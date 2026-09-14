
import { expect } from '@playwright/test';
import { BillingAddress } from './billingaddress';
import { ConfirmOrder } from './confirmorder';
import { PaymentInformation } from './paymentInformation';
import { PaymentMethod } from './paymentmethod';
import { ShippingAddress } from './shippingaddress';
import { ShippingMethod } from './shippingmethod';
import { OrderSuccessPage } from './ordersuccesspage';

export class CheckOutPage {

    constructor(page) {

        this.page = page;
        this.billingAddress = new BillingAddress(this.page);
        this.shippingAddress = new ShippingAddress(this.page);
        this.shippingMethod = new ShippingMethod(this.page);
        this.paymentMethod = new PaymentMethod(this.page);
        this.paymentInformation = new PaymentInformation(this.page);
        this.confirmOrder = new ConfirmOrder(this.page);
        this.orderSuccesspage = new OrderSuccessPage(this.page);
        
    }

    async clickContinueButton(pageName){

        await expect(pageName.root).toBeVisible({ timeout: 7000 });

        const screenTitle = await pageName.screenTitle();
        
        console.log("current screen title is:", screenTitle);

        //if ((screenTitle === 'confirm order'))  {
        if (/confirm order/i.test(screenTitle))  {
        

        await expect (pageName.root.getByRole('button', { name: /^confirm$/i })).toBeEnabled({ timeout: 5000 });
        await pageName.root.getByRole('button', { name: /^confirm$/i }).click();
        await this.page.waitForLoadState('networkidle');
        await expect(pageName.root.getByText(/^Submitting order information$/i)).toBeHidden();
        return true;

        }
        else
            {
                //await expect (pageName.root.getByRole('button', { name: /^continue$/i })).toBeEnabled({ timeout: 5000 });
                const continueBtn = pageName.root.getByRole('button', { name: /^continue$/i });
                
        await expect (continueBtn).toBeEnabled({ timeout: 5000 });
        await continueBtn.click();
        await this.page.waitForLoadState('networkidle');
        await this.validateContinueButtonIsHidden(pageName);
        return false;
        

        }
    }

    async validateContinueButtonIsHidden(pageName) {
        let loadingIndicator = pageName.root.getByText(/^Loading next step$/i);
        await expect(loadingIndicator).toBeHidden();
    }

    async performCheckOut(addressIndex, inStorePickUp, paymentMethod) {
        //this.billingAddress.selectAddressByIndex(addressIndex);

        await this.page.getByRole('combobox').selectOption({ index: addressIndex })

        await this.clickContinueButton(this.billingAddress)
        //await this.page.getByRole('button', { name: 'Continue' }).click();

        //await this.validateContinueButtonIsHidden(this.billingAddress.root);

        if (inStorePickUp) {
            await this.page.getByRole('checkbox', { name: 'In-Store Pickup' }).click();
            //await this.shippingAddress.selectInstorePicup()
        }
        else {
            await this.page.getByRole('combobox').selectOption({ index: addressIndex })
        }

        await this.clickContinueButton(this.shippingAddress)

        //await this.page.getByRole('button', { name: 'Continue' }).click();
        //await this.validateContinueButtonIsHidden(this.shippingAddress.root);

        
        switch (paymentMethod) {

            case 'Cash On Delivery':
                await this.page.getByRole('radio', { name: /Cash On Delivery/i }).click();
                //await this.page.getByRole('button', { name: 'Continue' }).click();
                await this.clickContinueButton(this.paymentMethod)
                //await this.validateContinueButtonIsHidden(this.paymentMethod.root);
                await expect(this.paymentInformation.screenTitleLocator).toBeVisible();
                await expect(this.paymentInformation.cashOnDeliveryPaymentInformation).toHaveText(/You will pay by COD/i);
                break;
            case 'Check / Money Order':
                await this.page.getByRole('radio', { name: paymentMethod }).click();
                //await this.page.getByRole('button', { name: 'Continue' }).click();
                await this.clickContinueButton(this.paymentMethod)
                //await this.validateContinueButtonIsHidden(this.paymentMethod.root);
                await expect(this.paymentInformation.screenTitleLocator).toBeVisible();
                await expect(this.paymentInformation.checkMailOrderPaymentInformation).toBeVisible();
                break;
            case 'Credit Card':
                await this.page.getByRole('radio', { name: /Credit Card/i }).click();
                //await this.page.getByRole('button', { name: 'Continue' }).click();
                await this.clickContinueButton(this.paymentMethod)
                //await this.validateContinueButtonIsHidden(this.paymentMethod.root);
                await expect(this.paymentInformation.screenTitleLocator).toBeVisible();
                await expect(this.paymentInformation.creditCardType).toBeVisible();
                await this.paymentInformation.paymentviaCreditCard()
                break;
            case 'Purchase Order':
                await this.page.getByRole('radio', { name: /Purchase Order/i }).click();
                //await this.page.getByRole('button', { name: 'Continue' }).click();
                await this.clickContinueButton(this.paymentMethod)
                //await this.validateContinueButtonIsHidden(this.paymentMethod.root);
                await expect(this.paymentInformation.screenTitleLocator).toBeVisible();
                await expect(this.paymentInformation.purchaseOrder).toBeVisible();
                break;

            default:
                console.log("Invalid Payment Method!")
                break;
        }
        if (paymentMethod === 'Credit Card') {
            expect(await this.confirmOrder.screenTitle()).toBe("confirm order");

        } else {
            await this.clickContinueButton(this.paymentInformation)
            //await this.page.getByRole('button', { name: 'Continue' }).click();
        }

        await this.confirmOrder.confirmOrderButton.click();

        await this.orderSuccesspage.validateAndExtractOrderNumber();
    }

}