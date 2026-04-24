import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  private readonly selectors = {
    page: '[data-test-id="dashboard-page"]',
    title: '[data-test-id="dashboard-title"]',
    sidebar: '[data-test-id="sidebar"]',
    logoutBtn: '[data-test-id="btn-logout"]',
    navRegister: '[data-test-id="nav-admin-register"]',
  };

  constructor(page: Page) {
    super(page);
  }

  async assertLoaded(): Promise<void> {
    await this.waitForSelector(this.selectors.page);
  }

  async getWelcomeTitle(): Promise<string> {
    return this.getText(this.selectors.title);
  }

  async logout(): Promise<void> {
    await this.click(this.selectors.logoutBtn);
  }

  async goToRegisterUser(): Promise<void> {
    await this.click(this.selectors.navRegister);
  }
}
