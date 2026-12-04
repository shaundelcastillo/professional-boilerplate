import { Request, Response } from 'express';
import { TaskService } from '../services/taskService';
import { TaskStatus } from '../entities/Task';
import { sendCreated, sendSuccess } from '../utils/response';

export class TaskController {
    static async getAll(req: Request, res: Response) {
        const userId = req.user!.userId;
        const isAdmin = req.user!.role === 'admin';
        const status = req.query.status as TaskStatus | undefined;

        const tasks = isAdmin
            ? await TaskService.getAllForAdmin(status)
            : await TaskService.getAllByUser(userId, status);

        return sendSuccess(res, tasks, 'Tasks retrieved successfully');
    }

    static async getById(req: Request, res: Response) {
        const userId = req.user!.userId;
        const isAdmin = req.user!.role === 'admin';
        const taskId = Number(req.params.id);
        const task = await TaskService.getByIdForUser(userId, taskId, isAdmin);

        return sendSuccess(res, task, 'Task retrieved successfully');
    }

    static async create(req: Request, res: Response) {
        const userId = req.user!.userId;
        const created = await TaskService.create(userId, req.body);

        return sendCreated(res, created, 'Task created successfully');
    }

    static async update(req: Request, res: Response) {
        const userId = req.user!.userId;
        const isAdmin = req.user!.role === 'admin';
        const taskId = Number(req.params.id);
        const updated = await TaskService.update(userId, taskId, req.body, isAdmin);

        return sendSuccess(res, updated, 'Task updated successfully');
    }

    static async delete(req: Request, res: Response) {
        const userId = req.user!.userId;
        const isAdmin = req.user!.role === 'admin';
        const taskId = Number(req.params.id);
        await TaskService.remove(userId, taskId, isAdmin);

        return sendSuccess(res, null, 'Task deleted successfully');
    }
}