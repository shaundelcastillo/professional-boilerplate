import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from '../config/env';

// Use require to avoid default import interop mismatches with helmet
const helmet = require('helmet');

const allowedOrigins = Array.from(
    new Set(
        [
            config.frontendUrl,
            'https://professional-boilerplate.vercel.app',
            'http://localhost:4200',
            'http://localhost:3000',
        ].filter(Boolean)
    )
);

export const helmetMiddleware = helmet({
    contentSecurityPolicy: config.isProd ? undefined : false,
    crossOriginEmbedderPolicy: false,
});

export const corsMiddleware = cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        const effectiveOrigins = config.isProd
            ? allowedOrigins
            : ['http://localhost:4200', 'http://localhost:3000', config.frontendUrl].filter(Boolean);

        if (effectiveOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
});

export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests, please try again later',
        },
    },
});