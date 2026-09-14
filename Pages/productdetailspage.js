import { CategoriesLeftMenu } from '../Pages/categoriesleftmenu';
import { expect } from '@playwright/test';
import { ProductLists } from '../Pages/productlists';

export class ProductDetailsPage {
    constructor(page) {

        //practising selectors with xpath
        this.page = page;
        this.productName = '.product-name';
        this.stockAvailabilityStatus = '//div[@class="stock"]//span[@class="value"]';
        this.qtyInput = '//input[contains(@id, "EnteredQuantity")]';
        //this.addtoCartButton = '//div[@class="add-to-cart-panel"]//input[@value="Add to cart"]'
        this.productOverview = '.overview';
        this.productOverviewElement = this.page.locator(this.productOverview);
        this.addtoCartButton = this.productOverviewElement.getByRole('button', {name: /^Add to cart$/});
        this.categoriesLeftMenu = new CategoriesLeftMenu(this.page)
        this.productLists = new ProductLists(this.page)
    
    }
    
    async addItemsToCart( productCategory, itemtobuy, qty) {

        //Clicking on product category
        await this.categoriesLeftMenu.selectCategory(productCategory);


        let filters = await this.productLists.filtersByPrice('under 25.00')
        await filters.click();
        await this.page.getByRole('link', { name: "Remove Filter" }).click();


        //Select the product you want to buy and navigate to Prduct details page.

        let selectedProduct;
        selectedProduct = await this.productLists.selectProductContainer(itemtobuy)

        let actualPrice = await this.productLists.getActualPrice(itemtobuy)

        let allActualPrices = await this.productLists.getAllActualPrices()

        await selectedProduct.getByRole('link', { name: itemtobuy, exact: true }).click();


        await expect(
            this.page.getByRole('heading', { name: itemtobuy })
        ).toContainText(itemtobuy);

        await this.page.getByLabel('Qty:').fill(qty.toString())

        //await this.page.locator(this.productOverview).getByRole('button', { name: /Add to Cart/i }).click()
        await this.clickAddToCartButton();
    }

    async clickAddToCartButton() {
              await this.addtoCartButton.click();
    }

}