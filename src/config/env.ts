import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  backendUrl: process.env.BACKEND_URL ?? '',
  serveFrontend: process.env.SERVE_FRONTEND !== 'false',
  dbUrl: process.env.DB_URL ?? '',
  dbSsl: process.env.DB_SSL === 'true',
  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev_secret_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
  },
  admin: {
    email: process.env.ADMIN_EMAIL ?? 'admin@sandwiches.local',
    password: process.env.ADMIN_PASSWORD ?? 'Admin1234!',
    name: process.env.ADMIN_NAME ?? 'Administrador',
  },
  mercadoPago: {
    accessToken: process.env.MP_ACCESS_TOKEN ?? '',
    webhookSecret: process.env.MP_WEBHOOK_SECRET ?? '',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
    apiKey: process.env.CLOUDINARY_API_KEY ?? '',
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
  },
};
