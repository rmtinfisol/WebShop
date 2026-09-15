import { expect } from '@playwright/test';

export class BillingAddress {

    constructor (page) {
        this.page = page;
        this.root = page.locator('#opc-billing');
        this.addressSelectLabel = this.root.locator('label[for="billing-address-select"]');
        this.addressDropDown = this.root.locator('#billing-address-select');
        //this.getScreenTitle = this.screenTitle();
    }

    async verifyDropDownLabelText(){
        await expect(this.root).toBeVisible({ timeout: 5000 })
        const expectedText = "Select a billing address from your address book or enter a new address."
        await expect(this.addressSelectLabel).toHaveText(expectedText);
        
    }

    async billingAddressSelectOption(addressText){

        await this.addressDropDown.selectOption({ label: addressText });
    }

    //select Address by index
    async selectAddressByIndex(dropDownIndex){
        //const currentSelectedValue = await this.addressDropDown.inputValue();
         //console.log(currentSelectedValue);

        const currentIndex = await this.addressDropDown.evaluate(el => el.selectedIndex)
                 console.log(currentIndex);

        if (currentIndex === 0){
            console.log("Default Address is selected")
        } else{
            await this.addressDropDown.selectOption({index: dropDownIndex})
        }

        

    }

    async screenTitle(){
        let screenTitle = await this.root.getByRole('heading', { level: 2 }).textContent()
        screenTitle = screenTitle.toLowerCase();
        return screenTitle
    }
}