export default () => ({
  port:        parseInt(process.env.PORT ?? '3001', 10),
  corsOrigin:  process.env.CORS_ORIGIN ?? '*',
  supabase: {
    url:       process.env.SUPABASE_URL!,
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    jwtSecret:  process.env.SUPABASE_JWT_SECRET!,
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },
});
