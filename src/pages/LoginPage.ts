import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly selectors = {
    page: '[data-test-id="login-page"]',
    username: '[data-test-id="input-username"]',
    password: '[data-test-id="input-password"]',
    loginBtn: '[data-test-id="btn-login"]',
    error: '[data-test-id="error-login"]',
  };

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate('/login');
    await this.waitForSelector(this.selectors.page);
  }

  async login(username: string, password: string): Promise<void> {
    await this.fill(this.selectors.username, username);
    await this.fill(this.selectors.password, password);
    await this.click(this.selectors.loginBtn);
  }

  async getErrorText(): Promise<string> {
    return this.getText(this.selectors.error);
  }
}
