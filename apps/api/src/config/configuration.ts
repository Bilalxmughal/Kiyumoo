export default () => ({
  port:        parseInt(process.env.PORT ?? '3001', 10),
  corsOrigin:  process.env.CORS_ORIGIN ?? '*',
  supabase: {
    url:        process.env.SUPABASE_URL!,
    anonKey:    process.env.SUPABASE_ANON_KEY!,
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    jwtSecret:  process.env.SUPABASE_JWT_SECRET!,
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },
  shopify: {
    apiKey:           process.env.SHOPIFY_API_KEY!,
    apiSecret:        process.env.SHOPIFY_API_SECRET!,
    appUrl:           process.env.SHOPIFY_APP_URL!,
    encryptKey:       process.env.SHOPIFY_ENCRYPT_KEY!,
    attributionSecret: process.env.SHOPIFY_ATTRIBUTION_SECRET!,
    merchantPortalUrl: process.env.SHOPIFY_MERCHANT_PORTAL_URL,
  },
});
