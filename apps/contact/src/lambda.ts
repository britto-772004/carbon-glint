import { createApp } from './app';
import { loadConfig } from './config';
import { createSender } from './providers';

/** Event shape of a Lambda Function URL / API Gateway HTTP API (v2), plus the REST API (v1) fields. */
export interface LambdaEvent {
  requestContext?: { http?: { method: string } };
  httpMethod?: string;
  rawPath?: string;
  path?: string;
  headers?: Record<string, string | undefined>;
  body?: string | null;
  isBase64Encoded?: boolean;
}

let app: ReturnType<typeof createApp> | undefined;

export async function handler(event: LambdaEvent) {
  if (!app) {
    const config = loadConfig();
    app = createApp(config, createSender(config));
  }
  const headers = Object.fromEntries(Object.entries(event.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
  const body =
    event.body && event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : (event.body ?? '');
  const res = await app({
    method: event.requestContext?.http?.method ?? event.httpMethod ?? 'GET',
    path: event.rawPath ?? event.path ?? '/',
    origin: headers.origin,
    body,
  });
  return { statusCode: res.status, headers: res.headers, body: res.body };
}
