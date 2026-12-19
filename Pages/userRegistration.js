import { fillSecret } from './utils/secretInput';
import dotenv from 'dotenv';

dotenv.config();

const registrationPassword = process.env.WEBSHOP_USER_PASSWORD;
if (!registrationPassword) {
  throw new Error('WEBSHOP_USER_PASSWORD is not set');
}

export class UserRegistration {

  constructor(page) {
    this.page = page;
    this.registerlink = "a.ico-register";
    this.genderMale = '#gender-male';
    this.genderFemale = '#gender-female';
    this.firstName = '#FirstName';
    this.lastName = '#LastName';
    this.email = '#Email';
    this.password = '#Password';
    this.confirmPassword = '#ConfirmPassword';
    this.registerButton = 'input#register-button';
    this.registrationSuccessMessage = '.result';
    this.continueButton = '//input[@value="Continue"]';
    this.userMyAccountInfoHeading = '.page-title > h1';

  }

  newUserRegistrationData = {
    gender: "Male",
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe1e@example.com',
    password: registrationPassword
  };

  async registerNewUser({ gender, firstName, lastName, email, password }) {

    if (gender === "Male") {
      await this.page.check(this.genderMale);
    } else {
      await this.page.check(this.genderFemale);
    }
    await this.page.fill(this.firstName, firstName);
    await this.page.fill(this.lastName, lastName);
    await this.page.fill(this.email, email);
    await fillSecret(this.page, this.password, registrationPassword);
    await fillSecret(this.page, this.confirmPassword, registrationPassword);
    await this.page.click(this.registerButton);
  }

  async registerNewUserwithRandomData() {

    const gender = Math.random() < 0.5 ? 'Male' : 'Female';
    const firstName = Math.random().toString(36).substring(2, 7);
    const lastName = Math.random().toString(36).substring(2, 7);
    const email = `${firstName}.${lastName}@example.com`;
    const password = registrationPassword;
    //Replace if passwords should be random
    //const password = `Pw-${Math.random().toString(36).slice(2, 10)}`; 


    if (gender === "Male") {
      await this.page.check(this.genderMale);
    } else {
      await this.page.check(this.genderFemale);
    }
    await this.page.fill(this.firstName, firstName);
    await this.page.fill(this.lastName, lastName);
    await this.page.fill(this.email, email);
    await fillSecret(this.page, this.password, password);
    await fillSecret(this.page, this.confirmPassword, password);
    await this.page.click(this.registerButton);
    return { gender, firstName, lastName, email, password: '********' };
  }

  clickContinueButton() {
    return this.page.click(this.continueButton);
  }

}


