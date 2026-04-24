import { z } from 'zod';
import { APIResponse } from '@playwright/test';
import { ApiHelper } from '../../utils/ApiHelper';
import { UserSchema, type User } from '../users/UserSchema';

export const LoginBodySchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});
export type LoginBody = z.infer<typeof LoginBodySchema>;

export interface LoginResult {
  user: User;
  raw: APIResponse;
}

export class LoginApi {
  private readonly endpoint = '/api/auth/login';

  constructor(private readonly api: ApiHelper) {}

  async login(body: LoginBody): Promise<LoginResult> {
    const res = await this.api.post(this.endpoint, {
      data: LoginBodySchema.parse(body),
    });
    if (!res.ok) {
      throw new Error(
        `Login failed for "${body.username}" (HTTP ${res.status})`,
      );
    }
    return {
      user: UserSchema.parse((res.body as { user: unknown }).user),
      raw: res.raw,
    };
  }
}
