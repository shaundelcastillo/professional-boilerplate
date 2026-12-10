import * as dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config();

const envSchema = Joi.object({
   NODE_ENV: Joi.string()
       .valid('development', 'production', 'test')
       .default('development'),
   PORT: Joi.number().default(3002),
   DB_HOST: Joi.string().required(),
   DB_PORT: Joi.number().default(3306),
   DB_USERNAME: Joi.string().required(),
   DB_PASSWORD: Joi.string().required(),
   DB_DATABASE: Joi.string().required(),
   DB_SSL: Joi.boolean().default(false),
   FRONTEND_URL: Joi.string().uri().default('http://localhost:4200'),

   // Add JWT configuration
   JWT_SECRET: Joi.string().min(32).required(),
   JWT_EXPIRES_IN: Joi.string().default('24h'),

   // Email configuration (Brevo HTTPS API + optional legacy SMTP fields)
   BREVO_API_KEY: Joi.string().optional().allow(''),
   EMAIL_FROM: Joi.string().email().required(),
   EMAIL_FROM_NAME: Joi.string().default('Benedicto College'),
   SMTP_HOST: Joi.string().optional().allow(''),
   SMTP_PORT: Joi.number().optional(),
   SMTP_USER: Joi.string().optional().allow(''),
   SMTP_PASS: Joi.string().optional().allow(''),
}).unknown();

const { value: env, error } = envSchema.prefs({
   errors: { label: 'key' }
}).validate(process.env);

if (error) {
   throw new Error(`❌ Environment validation error: ${error.message}`);
}

export const config = {
   env: env.NODE_ENV,
   isDev: env.NODE_ENV === 'development',
   isProd: env.NODE_ENV === 'production',
   isTest: env.NODE_ENV === 'test',
   port: env.PORT,
   db: {
       host: env.DB_HOST,
       port: env.DB_PORT,
       username: env.DB_USERNAME,
       password: env.DB_PASSWORD,
       database: env.DB_DATABASE,
       ssl: env.DB_SSL,
   },
   frontendUrl: env.FRONTEND_URL,

   // Add JWT config
   jwt: {
       secret: env.JWT_SECRET,
       expiresIn: env.JWT_EXPIRES_IN,
   },

   // Email config
   email: {
       brevoApiKey: env.BREVO_API_KEY,
       host: env.SMTP_HOST,
       port: env.SMTP_PORT,
       user: env.SMTP_USER,
       pass: env.SMTP_PASS,
       from: env.EMAIL_FROM,
       fromName: env.EMAIL_FROM_NAME,
   },
};