import { config } from '../config/env';
import { createLogger } from '../utils/logger';
import { InternalError } from '../utils/errors';

const logger = createLogger('EmailService');

export class EmailService {
    /**
     * Send verification email
     */
    static async sendVerificationEmail(email: string, token: string) {
        const verificationLink = `${config.frontendUrl}/verify-email?token=${token}`;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .button {
                        display: inline-block;
                        padding: 12px 24px;
                        background-color: #007bff;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        margin: 20px 0;
                    }
                    .footer { margin-top: 30px; font-size: 12px; color: #666; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h2>Welcome to Our App!</h2>
                    <p>Thank you for registering. Please verify your email address by clicking the button below:</p>

                    <a href="${verificationLink}" class="button">Verify Email Address</a>

                    <p>Or copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; font-size: 12px;">${verificationLink}</p>

                    <p><strong>This link will expire in 24 hours.</strong></p>

                    <p>If you didn't create an account, please ignore this email.</p>

                    <div class="footer">
                        <p>This is an automated message. Please do not reply.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        await this.sendEmail({
            to: email,
            subject: 'Verify Your Email Address',
            html,
        });
    }

    /**
     * Send password reset email
     */
    static async sendPasswordResetEmail(email: string, token: string) {
        const resetLink = `${config.frontendUrl}/auth/reset-password?token=${token}`;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .button {
                        display: inline-block;
                        padding: 12px 24px;
                        background-color: #dc3545;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                        margin: 20px 0;
                    }
                    .warning {
                        background-color: #fff3cd;
                        border-left: 4px solid #ffc107;
                        padding: 10px;
                        margin: 20px 0;
                    }
                    .footer { margin-top: 30px; font-size: 12px; color: #666; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h2>Password Reset Request</h2>
                    <p>We received a request to reset your password. Click the button below to create a new password:</p>

                    <a href="${resetLink}" class="button">Reset Password</a>

                    <p>Or copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; font-size: 12px;">${resetLink}</p>

                    <div class="warning">
                        <strong>⚠️ This link will expire in 1 hour.</strong>
                    </div>

                    <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>

                    <div class="footer">
                        <p>This is an automated message. Please do not reply.</p>
                        <p>If you have concerns about your account security, please contact support.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        await this.sendEmail({
            to: email,
            subject: 'Reset Your Password',
            html,
        });
    }

    /**
     * Generic email sender via Brevo HTTP Transactional Email API
     */
    private static async sendEmail(options: {
        to: string;
        subject: string;
        html: string;
    }) {
        const apiKey = process.env.BREVO_API_KEY;
        const senderEmail = process.env.EMAIL_FROM || config.email.from || 'shaunzohan@gmail.com';
        const senderName = process.env.EMAIL_FROM_NAME || 'Benedicto College';

        if (!apiKey) {
            logger.error('BREVO_API_KEY is missing');
            throw new InternalError('Email service is not configured');
        }

        try {
            const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    accept: 'application/json',
                    'api-key': apiKey,
                    'content-type': 'application/json',
                },
                body: JSON.stringify({
                    sender: {
                        name: senderName,
                        email: senderEmail,
                    },
                    to: [{ email: options.to }],
                    subject: options.subject,
                    htmlContent: options.html,
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Brevo API error (${response.status}): ${errorText}`);
            }

            logger.info('Email sent successfully via Brevo API', {
                to: options.to,
                subject: options.subject,
            });
        } catch (error) {
            logger.error('Failed to send email', {
                to: options.to,
                subject: options.subject,
                error,
            });
            throw new InternalError('Failed to send email');
        }
    }
}