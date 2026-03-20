import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  NODE_ENV: nodeEnv,
  PORT: Number(process.env.PORT || 3000),
  DB_FILE: process.env.DB_FILE || (nodeEnv === 'production' ? '/data/app.db' : './data/app.db'),
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-replace-in-prod',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COOKIE_NAME: process.env.COOKIE_NAME || 'admin_token',
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || '',
  ENABLE_AUTH_COOKIE: process.env.ENABLE_AUTH_COOKIE === 'true',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173',
  QINIU_ACCESS_KEY: process.env.QINIU_ACCESS_KEY || '',
  QINIU_SECRET_KEY: process.env.QINIU_SECRET_KEY || '',
  QINIU_BUCKET: process.env.QINIU_BUCKET || '',
  QINIU_DOMAIN: process.env.QINIU_DOMAIN || '',
  QINIU_UPLOAD_URL: process.env.QINIU_UPLOAD_URL || 'https://up.qiniup.com',
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'ChangeMe123!'
};
