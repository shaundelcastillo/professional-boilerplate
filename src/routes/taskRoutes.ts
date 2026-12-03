import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { validate } from '../middleware/validate';
import {
    createTaskSchema,
    updateTaskSchema,
    taskIdParamSchema,
    taskQuerySchema,
} from '../dto/task.dto';
import { asyncHandler } from '../utils/asyncHandler';
import { authMiddleware } from '../middleware/auth';

export const taskRoutes = Router();

taskRoutes.use(authMiddleware);

taskRoutes.get(
    '/',
    validate(taskQuerySchema, 'query'),
    asyncHandler(TaskController.getAll)
);

taskRoutes.get(
    '/:id',
    validate(taskIdParamSchema, 'params'),
    asyncHandler(TaskController.getById)
);

taskRoutes.post(
    '/',
    validate(createTaskSchema),
    asyncHandler(TaskController.create)
);

taskRoutes.put(
    '/:id',
    validate(taskIdParamSchema, 'params'),
    validate(updateTaskSchema),
    asyncHandler(TaskController.update)
);

taskRoutes.delete(
    '/:id',
    validate(taskIdParamSchema, 'params'),
    asyncHandler(TaskController.delete)
);