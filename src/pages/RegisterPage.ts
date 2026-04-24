import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegisterUserData {
  username: string;
  password: string;
  name: string;
  email: string;
  phone?: string;
  role?: 'user' | 'admin';
}

export class RegisterPage extends BasePage {
  private readonly selectors = {
    page: '[data-test-id="admin-register-page"]',
    form: '[data-test-id="form-register"]',
    username: '[data-test-id="input-username"]',
    password: '[data-test-id="input-password"]',
    name: '[data-test-id="input-name"]',
    email: '[data-test-id="input-email"]',
    phone: '[data-test-id="input-phone"]',
    role: '[data-test-id="select-role"]',
    registerBtn: '[data-test-id="btn-register"]',
    cancelBtn: '[data-test-id="btn-cancel"]',
  };

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate('/admin/register');
    await this.waitForSelector(this.selectors.page);
  }

  async registerUser(data: RegisterUserData): Promise<void> {
    await this.fill(this.selectors.username, data.username);
    await this.fill(this.selectors.password, data.password);
    await this.fill(this.selectors.name, data.name);
    await this.fill(this.selectors.email, data.email);
    if (data.phone) {
      await this.fill(this.selectors.phone, data.phone);
    }
    if (data.role) {
      await this.selectOption(this.selectors.role, data.role);
    }
    await this.click(this.selectors.registerBtn);
  }
}
