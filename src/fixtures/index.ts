import { test as base } from '@playwright/test';
import { UserManager } from '../users/UserManager';

type WorkerFixtures = {
  userManager: UserManager;
};

// eslint-disable-next-line @typescript-eslint/ban-types
export const test = base.extend<{}, WorkerFixtures>({
  userManager: [
    async ({ browser }, use): Promise<void> => {
      const manager = new UserManager(browser);
      await use(manager);
      await manager.cleanup();
    },
    { scope: 'worker' },
  ],
});

export { expect } from '@playwright/test';
