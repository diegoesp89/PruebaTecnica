import { Logger } from '@nestjs/common';
import { EventEmitter } from 'events';
import { Request, Response } from 'express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpLoggerMiddleware } from './http-logger.middleware';

describe('HttpLoggerMiddleware', () => {
  const middleware = new HttpLoggerMiddleware();

  afterEach(() => vi.restoreAllMocks());

  function request(statusCode: number) {
    const req = { method: 'GET', originalUrl: '/api/posts' } as Request;
    const res = Object.assign(new EventEmitter(), { statusCode }) as unknown as Response;
    const next = vi.fn();

    middleware.use(req, res, next);
    res.emit('finish');

    expect(next).toHaveBeenCalled();
  }

  it('Logs 2xx as log', () => {
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    request(200);
    expect(log).toHaveBeenCalledWith(expect.stringMatching(/^GET \/api\/posts 200 - \d+ms$/));
  });

  it('Logs 4xx as warn', () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    request(404);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/^GET \/api\/posts 404 - \d+ms$/));
  });

  it('Logs 5xx as error', () => {
    const error = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    request(500);
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/^GET \/api\/posts 500 - \d+ms$/));
  });
});
