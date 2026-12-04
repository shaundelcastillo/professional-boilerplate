import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { UserRole } from '../entities/User';
import { createLogger } from '../utils/logger';

const logger = createLogger('AuthMiddleware');

declare global {
   namespace Express {
       interface Request {
           user?: {
               userId: number;
               email: string;
               role: UserRole;
           };
       }
   }
}

export const authMiddleware = async (
   req: Request,
   res: Response,
   next: NextFunction
) => {
   try {
       const authHeader = req.headers.authorization;

       if (!authHeader) {
           throw new UnauthorizedError('No token provided');
       }

       if (!authHeader.startsWith('Bearer ')) {
           throw new UnauthorizedError('Invalid token format. Use: Bearer <token>');
       }

       const token = authHeader.split(' ')[1];

       if (!token) {
           throw new UnauthorizedError('No token provided');
       }

       const decoded = await AuthService.verifyToken(token);
       req.user = decoded;

       logger.debug('Token validated', { userId: decoded.userId, role: decoded.role });
       next();
   } catch (error) {
       if (error instanceof UnauthorizedError) {
           logger.warn('Authentication failed', {
               path: req.path,
               error: error.message,
           });
           next(error);
       } else {
           logger.error('Auth middleware error', { error });
           next(new UnauthorizedError('Authentication failed'));
       }
   }
};

export const adminOnly = (
   req: Request,
   _res: Response,
   next: NextFunction
) => {
   if (!req.user) {
       return next(new UnauthorizedError('Authentication required'));
   }

   if (req.user.role !== 'admin') {
       logger.warn('Forbidden admin access attempt', {
           userId: req.user.userId,
           role: req.user.role,
           path: req.path,
       });
       return next(new ForbiddenError('Admin access required'));
   }

   next();
};