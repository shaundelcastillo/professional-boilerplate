import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/data-source';
import { User, UserRole } from '../entities/User';
import { UnauthorizedError } from '../utils/errors';
import { config } from '../config/env';
import { createLogger } from '../utils/logger';

const logger = createLogger('AuthService');
const userRepository = AppDataSource.getRepository(User);

interface LoginInput {
    email: string;
    password: string;
}

interface TokenPayload {
    userId: number;
    email: string;
    role: UserRole;
}

interface AuthResponse {
    token: string;
    user: {
        id: number;
        email: string;
        name: string;
        role: UserRole;
    };
}

export class AuthService {
    static async login(input: LoginInput): Promise<AuthResponse> {
        const normalizedEmail = input.email.trim().toLowerCase();
        const { password } = input;

        const user = await userRepository.findOne({
            where: { email: normalizedEmail },
            select: ['id', 'email', 'name', 'role', 'password', 'isActive', 'isVerified'],
        });

        if (!user) {
            logger.warn('Login attempt with non-existent email', { email: normalizedEmail });
            throw new UnauthorizedError('Invalid email or password');
        }

        if (!user.isVerified) {
            logger.warn('Login attempt for unverified account', { email: normalizedEmail });
            throw new UnauthorizedError(
                'Please verify your email address before logging in. Check your inbox for the verification link.'
            );
        }

        if (!user.isActive) {
            logger.warn('Login attempt for inactive account', { email: normalizedEmail });
            throw new UnauthorizedError('Account is deactivated');
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            logger.warn('Login attempt with wrong password', { email: normalizedEmail });
            throw new UnauthorizedError('Invalid email or password');
        }

        const tokenPayload: TokenPayload = {
            userId: user.id,
            email: user.email,
            role: user.role ?? 'user',
        };

        const token = jwt.sign(tokenPayload, config.jwt.secret, {
            expiresIn: config.jwt.expiresIn,
        });

        logger.info('User logged in successfully', { userId: user.id, email: user.email, role: user.role });

        return {
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role ?? 'user',
            },
        };
    }

    static async verifyToken(token: string): Promise<TokenPayload> {
        try {
            const decoded = jwt.verify(token, config.jwt.secret) as TokenPayload;
            return {
                ...decoded,
                role: decoded.role ?? 'user',
            };
        } catch (error: any) {
            if (error.name === 'TokenExpiredError') {
                throw new UnauthorizedError('Token has expired');
            }
            if (error.name === 'JsonWebTokenError') {
                throw new UnauthorizedError('Invalid token');
            }
            throw new UnauthorizedError('Authentication failed');
        }
    }

    static async getUserFromToken(token: string): Promise<User> {
        const decoded = await this.verifyToken(token);

        const user = await userRepository.findOne({
            where: { id: decoded.userId },
            select: ['id', 'email', 'name', 'role', 'isActive', 'createdAt'],
        });

        if (!user) {
            throw new UnauthorizedError('User not found');
        }

        if (!user.isActive) {
            throw new UnauthorizedError('Account is deactivated');
        }

        return user;
    }
}