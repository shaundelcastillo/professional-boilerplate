import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { validate } from '../middleware/validate';
import {
    createUserSchema,
    updateUserSchema,
    idParamSchema,
    paginationQuerySchema,
} from '../dto/user.dto';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware, adminOnly } from '../middleware/auth';

export const userRoutes = Router();

// Public route
userRoutes.post(
    '/',
    validate(createUserSchema),
    asyncHandler(UserController.create)
);

// Admin-only management routes
userRoutes.get(
    '/',
    authMiddleware,
    adminOnly,
    validate(paginationQuerySchema, 'query'),
    asyncHandler(UserController.getAll)
);

userRoutes.get(
    '/:id',
    authMiddleware,
    adminOnly,
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.getById)
);

userRoutes.put(
    '/:id',
    authMiddleware,
    adminOnly,
    validate(idParamSchema, 'params'),
    validate(updateUserSchema),
    asyncHandler(UserController.update)
);

userRoutes.delete(
    '/:id',
    authMiddleware,
    adminOnly,
    validate(idParamSchema, 'params'),
    asyncHandler(UserController.delete)
);