import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';

async function bootstrap() {
  const isProd = process.env.NODE_ENV === 'production';

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      bodyLimit: 2 * 1024 * 1024,
      logger: {
        level: isProd ? 'info' : 'debug',
        transport: isProd ? undefined : { target: 'pino-pretty', options: { colorize: true, singleLine: true } },
        redact: ['req.headers.authorization'],
      },
    }),
  );

  const cfg = app.get(ConfigService);

  // Capture rawBody for Shopify webhook HMAC verification.
  // preParsing runs before body parsing; we buffer the payload, attach it
  // to the request, then return a PassThrough that replays the bytes so
  // Fastify's JSON parser still receives a proper byte-mode stream.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fastifyInstance = app.getHttpAdapter().getInstance() as any;
  const { PassThrough } = await import('node:stream');
  fastifyInstance.addHook(
    'preParsing',
    async (request: { rawBody?: Buffer }, _reply: unknown, payload: AsyncIterable<Buffer>) => {
      const chunks: Buffer[] = [];
      for await (const chunk of payload) chunks.push(chunk);
      const raw = Buffer.concat(chunks);
      request.rawBody = raw;
      const pt = new PassThrough();
      pt.end(raw);
      return pt;
    },
  );

  await app.register(require('@fastify/helmet'));
  await app.register(require('@fastify/cors'), {
    origin: cfg.get<string>('CORS_ORIGIN', '*'),
    credentials: true,
  });

  app.setGlobalPrefix('v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = cfg.get<number>('PORT', 3001);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
