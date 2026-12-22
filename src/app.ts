import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();
app.set('trust proxy', 1);

app.use((req, _res, next) => {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.ip || req.socket.remoteAddress || 'desconocida';
  const origin = req.headers.origin || req.headers.referer || 'directo';
  console.log(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} | IP: ${rawIp} | Origin: ${origin}`
  );
  next();
});

const allowedOrigins = env.frontendUrl
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  if (env.nodeEnv !== 'production') {
    return /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/.test(
      origin
    );
  }
  return false;
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origen no permitido por CORS'));
      }
    },
    credentials: true,
  })
);
app.use(express.json());

app.use('/api', routes);

// Serve compiled frontend when running as a single Web Service
const frontDistDir = path.resolve(__dirname, '../../front/dist');
const frontIndexHtml = path.join(frontDistDir, 'index.html');

if (env.serveFrontend && fs.existsSync(frontIndexHtml)) {
  app.use(express.static(frontDistDir));
  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/api') &&
      !req.path.startsWith('/uploads')
    ) {
      res.sendFile(frontIndexHtml);
      return;
    }
    next();
  });
}

app.use(errorHandler);

export default app;
