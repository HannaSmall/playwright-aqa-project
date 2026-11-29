export class RegistrationPage {
  constructor(page) {
    this.page = page;
    this.signUpButton = page.getByRole('button', { name: 'Sign up', exact: true });
    this.form = page.locator('.modal-content');
    this.heading = this.form.getByRole('heading', { name: 'Registration' });
    this.registerButton = this.form.getByRole('button', { name: 'Register', exact: true });
    this.fields = {
      Name: this.form.locator('#signupName'),
      'Last name': this.form.locator('#signupLastName'),
      Email: this.form.locator('#signupEmail'),
      Password: this.form.locator('#signupPassword'),
      'Re-enter password': this.form.locator('#signupRepeatPassword'),
    };
  }

  async open() {
    await this.page.goto('/');
    await this.signUpButton.click();
  }

  async fill({ name, lastName, email, password, repeatPassword }) {
    await this.fields.Name.fill(name);
    await this.fields['Last name'].fill(lastName);
    await this.fields.Email.fill(email);
    await this.fields.Password.fill(password);
    if (repeatPassword !== undefined) {
      await this.fields['Re-enter password'].fill(repeatPassword);
    }
  }

  async fillAndBlur(label, value) {
    const field = this.fields[label];
    await field.focus();
    await field.fill(value);
    await field.blur();
  }

  error(message) {
    return this.form.getByText(message, { exact: true });
  }
}
