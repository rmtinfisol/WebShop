import {test,expect} from "@playwright/test";
import dotenv from 'dotenv';

dotenv.config();

const WEBSHOP_USER_EMAIL = process.env.WEBSHOP_USER_EMAIL;
const WEBSHOP_USER_PASSWORD = process.env.WEBSHOP_USER_PASSWORD;


test("Creating the storage state", async ({page}) =>{

    //Login to Application
    await page.goto('https://demowebshop.tricentis.com/login')
    await page.locator('#Email').fill(WEBSHOP_USER_EMAIL)
    await page.locator('#Password').fill(WEBSHOP_USER_PASSWORD)
    await page.locator('.login-button').click();
    await page.waitForTimeout(5000)
    //Save the storage state

    await page.context().storageState({path:'test_data/authentication.json'})


})