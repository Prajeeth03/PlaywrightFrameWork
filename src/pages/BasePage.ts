import { Page, Locator } from '@playwright/test';
import { step } from 'allure-js-commons';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  protected locator(selector: string): Locator {
    return this.page.locator(selector);
  }

  private async run<T>(
    action: () => Promise<T>,
    description?: string,
  ): Promise<T> {
    if (description) {
      return step(description, action);
    }
    return action();
  }

  async click(selector: string, description?: string): Promise<void> {
    await this.run(() => this.page.locator(selector).click(), description);
  }

  async fill(
    selector: string,
    value: string,
    description?: string,
  ): Promise<void> {
    await this.run(() => this.page.locator(selector).fill(value), description);
  }

  async selectOption(
    selector: string,
    value: string,
    description?: string,
  ): Promise<void> {
    await this.run(
      () => this.page.locator(selector).selectOption(value),
      description,
    );
  }

  async getText(selector: string, description?: string): Promise<string> {
    return this.run(() => this.page.locator(selector).innerText(), description);
  }

  async isVisible(selector: string, description?: string): Promise<boolean> {
    return this.run(() => this.page.locator(selector).isVisible(), description);
  }

  async waitForSelector(selector: string, description?: string): Promise<void> {
    await this.run(() => this.page.waitForSelector(selector), description);
  }

  async navigate(path: string, description?: string): Promise<void> {
    await this.run(() => this.page.goto(path), description);
  }
}
