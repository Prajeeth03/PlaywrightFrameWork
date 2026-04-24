import { APIRequestContext, APIResponse } from '@playwright/test';
import { attachment, step } from 'allure-js-commons';

export interface RequestOptions {
  headers?: Record<string, string>;
  data?: unknown;
  params?: Record<string, string | number | boolean>;
}

export interface ApiResponse<T = unknown> {
  status: number;
  headers: Record<string, string>;
  body: T;
  raw: APIResponse;
  ok: boolean;
}

export class ApiHelper {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseURL: string = process.env.API_URL ??
      'http://localhost:5000',
  ) {}

  async get<T = unknown>(
    path: string,
    options?: RequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.execute<T>('GET', path, options);
  }

  async post<T = unknown>(
    path: string,
    options?: RequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.execute<T>('POST', path, options);
  }

  async put<T = unknown>(
    path: string,
    options?: RequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.execute<T>('PUT', path, options);
  }

  async patch<T = unknown>(
    path: string,
    options?: RequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.execute<T>('PATCH', path, options);
  }

  async delete<T = unknown>(
    path: string,
    options?: RequestOptions,
  ): Promise<ApiResponse<T>> {
    return this.execute<T>('DELETE', path, options);
  }

  private async execute<T>(
    method: string,
    path: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const url = path.startsWith('http') ? path : `${this.baseURL}${path}`;
    const { headers = {}, data, params } = options;

    const reqHeaders = { ...headers };
    if (
      data !== undefined &&
      !reqHeaders['Content-Type'] &&
      !reqHeaders['content-type']
    ) {
      reqHeaders['Content-Type'] = 'application/json';
    }

    const raw = await this.request.fetch(url, {
      method,
      headers: reqHeaders,
      ...(data !== undefined && { data }),
      ...(params !== undefined && { params }),
    });

    const body = await this.parseBody<T>(raw);
    const resHeaders = raw.headers();

    await this.logToAllure(
      method,
      url,
      reqHeaders,
      data,
      raw.status(),
      resHeaders,
      body,
    );

    return {
      status: raw.status(),
      headers: resHeaders,
      body,
      raw,
      ok: raw.ok(),
    };
  }

  private async parseBody<T>(response: APIResponse): Promise<T> {
    const ct = response.headers()['content-type'] ?? '';
    try {
      if (ct.includes('application/json')) {
        return response.json() as Promise<T>;
      }
    } catch {
      // fall through to text
    }
    return response.text() as unknown as T;
  }

  private buildCurl(
    method: string,
    url: string,
    headers: Record<string, string>,
    body?: unknown,
  ): string {
    const lines = [`curl -X ${method} '${url}'`];
    for (const [k, v] of Object.entries(headers)) {
      lines.push(`  -H '${k}: ${v}'`);
    }
    if (body !== undefined) {
      lines.push(`  -d '${JSON.stringify(body)}'`);
    }
    return lines.join(' \\\n');
  }

  private async logToAllure(
    method: string,
    url: string,
    reqHeaders: Record<string, string>,
    reqBody: unknown,
    status: number,
    resHeaders: Record<string, string>,
    resBody: unknown,
  ): Promise<void> {
    try {
      await step(`${method} ${url} → ${status}`, async () => {
        await attachment(
          'cURL',
          this.buildCurl(method, url, reqHeaders, reqBody),
          'text/plain',
        );
        await attachment(
          'Request',
          JSON.stringify(
            { url, method, headers: reqHeaders, body: reqBody },
            null,
            2,
          ),
          'application/json',
        );
        await attachment(
          'Response',
          JSON.stringify(
            { status, headers: resHeaders, body: resBody },
            null,
            2,
          ),
          'application/json',
        );
      });
    } catch {
      // Allure reporter not active — skip
    }
  }
}
