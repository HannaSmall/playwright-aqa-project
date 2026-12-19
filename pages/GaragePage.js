export class GaragePage {
  constructor(page) {
    this.url = /\/panel\/garage\/?$/;
    this.heading = page.getByRole('heading', { name: 'Garage', exact: true });
  }
}
