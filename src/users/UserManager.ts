import {
  Browser,
  BrowserContext,
  Page,
  APIRequestContext,
  request as playwrightRequest,
} from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { ApiHelper } from '../utils/ApiHelper';
import { LoginApi } from '../api/auth/LoginApi';
import { LogoutApi } from '../api/auth/LogoutApi';
import { ListUsersApi } from '../api/users/ListUsersApi';
import { CreateUserApi } from '../api/users/CreateUserApi';
import { DeleteUserApi } from '../api/users/DeleteUserApi';
import { type UserRole } from '../api/users/UserSchema';

export type { UserRole };

interface StoredUser {
  username: string;
  password: string;
  role: UserRole;
  name: string;
}

interface ActiveContext {
  contextId: string;
  page?: Page;
  browserContext?: BrowserContext;
  request: APIRequestContext;
  user: StoredUser;
  isNew: boolean;
}

type Cookie = {
  name: string;
  value: string;
  domain: string;
  path: string;
  httpOnly: boolean;
};

const USER_ROLES: readonly UserRole[] = ['admin', 'user'];
const USERS_JSON = path.join(__dirname, 'users.json');
const API_URL = process.env.API_URL ?? 'http://localhost:5000';
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const ADMIN_CREDS = { username: 'admin', password: 'Admin@123' };

export class UserManager {
  private readonly contexts = new Map<string, ActiveContext>();
  private readonly inUse = new Set<string>();
  private adminRequest: APIRequestContext | undefined;
  private idCounter = 0;

  constructor(private readonly browser: Browser) {}

  // ─── Page variants ────────────────────────────────────────────────────────

  async getUserPage(
    identifier: string,
  ): Promise<{ page: Page; contextId: string }> {
    const hardcoded = this.pickAvailableUser(identifier);
    if (hardcoded) {
      return this.buildPageContext(hardcoded, false);
    }
    const user = await this.provisionUser(this.resolveRole(identifier));
    return this.buildPageContext(user, true);
  }

  async getNewUserPage(
    role: UserRole,
    name?: string,
  ): Promise<{ page: Page; contextId: string }> {
    const user = await this.provisionUser(role, name);
    return this.buildPageContext(user, true);
  }

  // ─── API (request context) variants ───────────────────────────────────────

  async getUserAPI(
    identifier: string,
  ): Promise<{ request: APIRequestContext; contextId: string }> {
    const existing = this.findExistingContext(identifier);
    if (existing) {
      return { request: existing.request, contextId: existing.contextId };
    }

    const hardcoded = this.pickAvailableUser(identifier);
    if (hardcoded) {
      return this.buildAPIContext(hardcoded, false);
    }
    const user = await this.provisionUser(this.resolveRole(identifier));
    return this.buildAPIContext(user, true);
  }

  async getNewUserAPI(
    role: UserRole,
    name?: string,
  ): Promise<{ request: APIRequestContext; contextId: string }> {
    const user = await this.provisionUser(role, name);
    return this.buildAPIContext(user, true);
  }

  // ─── Lifecycle ─────────────────────────────────────────────────────────────

  async logout(contextId: string): Promise<void> {
    const ctx = this.contexts.get(contextId);
    if (!ctx) {
      return;
    }
    try {
      await new LogoutApi(new ApiHelper(ctx.request, API_URL)).logout();
    } catch {
      // ignore — session may already be gone
    }
    await this.teardownContext(ctx);
    this.contexts.delete(contextId);
  }

  async cleanup(): Promise<void> {
    const newUsers = [...this.contexts.values()].filter(c => c.isNew);
    if (newUsers.length > 0) {
      try {
        const adminHelper = await this.getAdminHelper();
        const { body: allUsers } = await new ListUsersApi(adminHelper).list();
        for (const ctx of newUsers) {
          const found = allUsers.find(u => u.username === ctx.user.username);
          if (found) {
            await new DeleteUserApi(adminHelper)
              .delete(found.id)
              .catch(() => undefined);
          }
        }
      } catch {
        // best-effort — skip if admin session expired
      }
    }

    for (const ctx of this.contexts.values()) {
      await this.teardownContext(ctx);
    }
    this.contexts.clear();
    this.inUse.clear();

    if (this.adminRequest) {
      await this.adminRequest.dispose().catch(() => undefined);
      this.adminRequest = undefined;
    }
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private pickAvailableUser(identifier: string): StoredUser | null {
    const byRole = (USER_ROLES as readonly string[]).includes(identifier);
    const pool = this.loadUsers().filter(u =>
      byRole
        ? u.role === identifier
        : u.name === identifier || u.username === identifier,
    );
    const free = pool.filter(u => !this.inUse.has(u.username));
    if (free.length === 0) {
      return null;
    }
    return free[Math.floor(Math.random() * free.length)];
  }

  private findExistingContext(identifier: string): ActiveContext | null {
    const byRole = (USER_ROLES as readonly string[]).includes(identifier);
    for (const ctx of this.contexts.values()) {
      const hit = byRole
        ? ctx.user.role === identifier
        : ctx.user.name === identifier || ctx.user.username === identifier;
      if (hit) {
        return ctx;
      }
    }
    return null;
  }

  private resolveRole(identifier: string): UserRole {
    return (USER_ROLES as readonly string[]).includes(identifier)
      ? (identifier as UserRole)
      : 'user';
  }

  private async provisionUser(
    role: UserRole,
    name?: string,
  ): Promise<StoredUser> {
    const ts = `${Date.now()}_${++this.idCounter}`;
    const user: StoredUser = {
      username: `auto_${role}_${ts}`,
      password: 'Auto@Test1',
      name: name ?? `Auto ${role} ${ts}`,
      role,
    };

    await new CreateUserApi(await this.getAdminHelper()).create({
      username: user.username,
      password: user.password,
      name: user.name,
      role: user.role,
      email: `${user.username}@test.local`,
      phone: '0000000000',
    });

    return user;
  }

  private async buildPageContext(
    user: StoredUser,
    isNew: boolean,
  ): Promise<{ page: Page; contextId: string }> {
    const cookies = await this.loginForCookies(user.username, user.password);
    const browserContext = await this.browser.newContext({ baseURL: BASE_URL });
    await browserContext.addCookies(cookies);
    const page = await browserContext.newPage();

    const apiRequest = await playwrightRequest.newContext({
      baseURL: API_URL,
      extraHTTPHeaders: { Cookie: this.cookieHeader(cookies) },
    });

    const contextId = this.nextId();
    this.contexts.set(contextId, {
      contextId,
      page,
      browserContext,
      request: apiRequest,
      user,
      isNew,
    });
    this.inUse.add(user.username);
    return { page, contextId };
  }

  private async buildAPIContext(
    user: StoredUser,
    isNew: boolean,
  ): Promise<{ request: APIRequestContext; contextId: string }> {
    const cookies = await this.loginForCookies(user.username, user.password);
    const apiRequest = await playwrightRequest.newContext({
      baseURL: API_URL,
      extraHTTPHeaders: { Cookie: this.cookieHeader(cookies) },
    });

    const contextId = this.nextId();
    this.contexts.set(contextId, {
      contextId,
      request: apiRequest,
      user,
      isNew,
    });
    this.inUse.add(user.username);
    return { request: apiRequest, contextId };
  }

  private async loginForCookies(
    username: string,
    password: string,
  ): Promise<Cookie[]> {
    const req = await playwrightRequest.newContext({ baseURL: API_URL });
    try {
      const { raw } = await new LoginApi(new ApiHelper(req, API_URL)).login({
        username,
        password,
      });
      return this.parseCookies(raw.headers()['set-cookie'] ?? '');
    } finally {
      await req.dispose();
    }
  }

  private parseCookies(raw: string): Cookie[] {
    if (!raw) {
      return [];
    }
    return raw
      .split(/\r?\n/)
      .map(line => line.split(';')[0].trim())
      .filter(Boolean)
      .map(pair => {
        const eq = pair.indexOf('=');
        return {
          name: pair.slice(0, eq).trim(),
          value: pair.slice(eq + 1).trim(),
          domain: 'localhost',
          path: '/',
          httpOnly: true,
        };
      });
  }

  private cookieHeader(cookies: Cookie[]): string {
    return cookies.map(c => `${c.name}=${c.value}`).join('; ');
  }

  private async getAdminHelper(): Promise<ApiHelper> {
    if (!this.adminRequest) {
      const cookies = await this.loginForCookies(
        ADMIN_CREDS.username,
        ADMIN_CREDS.password,
      );
      this.adminRequest = await playwrightRequest.newContext({
        baseURL: API_URL,
        extraHTTPHeaders: { Cookie: this.cookieHeader(cookies) },
      });
    }
    return new ApiHelper(this.adminRequest, API_URL);
  }

  private async teardownContext(ctx: ActiveContext): Promise<void> {
    await ctx.request.dispose().catch(() => undefined);
    await ctx.browserContext?.close().catch(() => undefined);
    this.inUse.delete(ctx.user.username);
  }

  private loadUsers(): StoredUser[] {
    try {
      return JSON.parse(fs.readFileSync(USERS_JSON, 'utf-8')) as StoredUser[];
    } catch {
      return [];
    }
  }

  private nextId(): string {
    return `ctx_${Date.now()}_${++this.idCounter}`;
  }
}
