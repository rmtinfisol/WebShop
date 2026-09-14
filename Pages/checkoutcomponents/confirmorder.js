import {test, expect} from "@playwright/test";

export class ConfirmOrder {
    constructor (page){
        this.page = page;
        this.root = page.locator('#opc-confirm_order');
        //this.confirmOrderDetails = this.root.locator('#checkout-confirm-order-load');
        this.confirmOrderDetails = this.root.locator('.order-review-data');
        this.confirmOrderButton = this.root.getByRole('button', { name: 'Confirm' });
    }

        async screenTitle(){
        let screenTitle = await this.root.getByRole('heading', { level: 2 }).textContent()
        screenTitle = screenTitle.toLowerCase();
        return screenTitle
    }
}