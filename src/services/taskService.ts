import { AppDataSource } from '../config/data-source';
import { Task, TaskPriority, TaskStatus } from '../entities/Task';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';
import { NotFoundError } from '../utils/errors';

export class TaskService {
    private static getRepository() {
        return AppDataSource.getRepository(Task);
    }

    static async getAllByUser(userId: number, statusFilter?: TaskStatus) {
        const repo = this.getRepository();
        const where: { userId: number; status?: TaskStatus } = { userId };

        if (statusFilter) {
            where.status = statusFilter;
        }

        return repo.find({
            where,
            order: { createdAt: 'DESC', id: 'DESC' },
        });
    }

    static async getAllForAdmin(statusFilter?: TaskStatus) {
        const repo = this.getRepository();
        const where: { status?: TaskStatus } = {};

        if (statusFilter) {
            where.status = statusFilter;
        }

        return repo.find({
            where,
            order: { createdAt: 'DESC', id: 'DESC' },
        });
    }

    static async getByIdForUser(userId: number, taskId: number, isAdmin = false) {
        const repo = this.getRepository();
        const task = await repo.findOne({
            where: isAdmin ? { id: taskId } : { id: taskId, userId },
        });

        if (!task) {
            throw new NotFoundError('Task', taskId);
        }

        return task;
    }

    static async create(userId: number, payload: CreateTaskDto) {
        const repo = this.getRepository();
        const task = repo.create({
            userId,
            title: payload.title.trim(),
            description: payload.description ? payload.description.trim() : null,
            status: payload.status ?? 'pending',
            priority: payload.priority ?? 'medium',
        });

        return repo.save(task);
    }

    static async update(
        userId: number,
        taskId: number,
        payload: UpdateTaskDto,
        isAdmin = false
    ) {
        const repo = this.getRepository();
        const task = await repo.findOne({
            where: isAdmin ? { id: taskId } : { id: taskId, userId },
        });

        if (!task) {
            throw new NotFoundError('Task', taskId);
        }

        if (payload.title !== undefined) {
            task.title = payload.title.trim();
        }
        if (payload.description !== undefined) {
            task.description = payload.description ? payload.description.trim() : null;
        }
        if (payload.status !== undefined) {
            task.status = payload.status as TaskStatus;
        }
        if (payload.priority !== undefined) {
            task.priority = payload.priority as TaskPriority;
        }

        return repo.save(task);
    }

    static async remove(userId: number, taskId: number, isAdmin = false) {
        const repo = this.getRepository();
        const task = await repo.findOne({
            where: isAdmin ? { id: taskId } : { id: taskId, userId },
        });

        if (!task) {
            throw new NotFoundError('Task', taskId);
        }

        await repo.remove(task);
    }
}