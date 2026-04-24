import { Page } from '@playwright/test';

export async function waitForNetworkIdle(
  page: Page,
  timeout: number = 5000,
): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout });
}

export function generateRandomEmail(): string {
  return `test.user.${Date.now()}@example.com`;
}

export function generateRandomString(length: number = 8): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(
    { length },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join('');
}

export async function retryAction<T>(
  action: () => Promise<T>,
  retries: number = 3,
  delayMs: number = 1000,
): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await action();
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  throw new Error('Max retries exceeded');
}
