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
      logger: {
        level: isProd ? 'info' : 'debug',
        transport: isProd ? undefined : { target: 'pino-pretty', options: { colorize: true, singleLine: true } },
        redact: ['req.headers.authorization'],
      },
    }),
  );

  const cfg = app.get(ConfigService);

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
