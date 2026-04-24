import { BrowserContext, Page } from '@playwright/test';
import { test, expect } from '../../src/fixtures';
import { DashboardPage } from '../../src/pages/DashboardPage';
import { LoginPage } from '../../src/pages/LoginPage';
import { RegisterPage } from '../../src/pages/RegisterPage';
import { ApiHelper } from '../../src/utils/ApiHelper';
import { DeleteUserApi } from '../../src/api/users/DeleteUserApi';
import { ListUsersApi } from '../../src/api/users/ListUsersApi';
import { generateRandomString } from '../../src/utils/helpers';

const API_URL = process.env.API_URL ?? 'http://localhost:5000';

test('Admin creates new user and new user can login', async ({
  browser,
  userManager,
}) => {
  const suffix = generateRandomString(6);
  const newUser = {
    username: `newuser_${suffix}`,
    password: 'Test@1234',
    name: `New User ${suffix}`,
    email: `newuser_${suffix}@test.local`,
    phone: '0000000000',
    role: 'user' as const,
  };

  // Step 1: Login as admin via fixture
  const { page: adminPage } = await test.step('Login as admin', async () =>
    userManager.getUserPage('admin'));

  // Step 2: Admin navigates to register page and creates new user via UI
  await test.step('Admin creates new user via UI', async () => {
    const dashboard = new DashboardPage(adminPage);
    await adminPage.goto('/dashboard');
    await dashboard.assertLoaded();
    await dashboard.goToRegisterUser();

    const registerPage = new RegisterPage(adminPage);
    await registerPage.registerUser(newUser);
    await adminPage.waitForURL('**/admin/users');
  });

  // Step 3: Open a new browser context and login as new user, verify dashboard
  let newUserContext!: BrowserContext;
  let newUserPage!: Page;

  await test.step('New user logs in and dashboard loads', async () => {
    newUserContext = await browser.newContext();
    newUserPage = await newUserContext.newPage();

    const loginPage = new LoginPage(newUserPage);
    await loginPage.goto();
    await loginPage.login(newUser.username, newUser.password);

    const dashboard = new DashboardPage(newUserPage);
    await dashboard.assertLoaded();
    expect(await dashboard.getWelcomeTitle()).toContain(newUser.name);
  });

  // Step 4: Logout the new user
  await test.step('New user logs out', async () => {
    const dashboard = new DashboardPage(newUserPage);
    await dashboard.logout();
    await newUserPage.waitForURL('**/login');
    await newUserContext.close();
  });

  // Step 5: Admin deletes new user via API
  await test.step('Admin deletes new user via API', async () => {
    const { request } = await userManager.getUserAPI('admin');
    const helper = new ApiHelper(request, API_URL);
    const { body: users } = await new ListUsersApi(helper).list();
    const target = users.find(u => u.username === newUser.username);
    if (target) {
      await new DeleteUserApi(helper).delete(target.id);
    }
  });
});
