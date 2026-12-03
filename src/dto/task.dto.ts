import Joi from 'joi';

export const createTaskSchema = Joi.object({
    title: Joi.string().trim().min(1).max(150).required(),
    description: Joi.string().trim().max(1000).allow('', null).optional(),
    status: Joi.string().valid('pending', 'in_progress', 'completed').optional(),
    priority: Joi.string().valid('low', 'medium', 'high').optional(),
});

export const updateTaskSchema = Joi.object({
    title: Joi.string().trim().min(1).max(150).optional(),
    description: Joi.string().trim().max(1000).allow('', null).optional(),
    status: Joi.string().valid('pending', 'in_progress', 'completed').optional(),
    priority: Joi.string().valid('low', 'medium', 'high').optional(),
}).min(1);

export const taskIdParamSchema = Joi.object({
    id: Joi.number().integer().positive().required(),
});

export const taskQuerySchema = Joi.object({
    status: Joi.string().valid('pending', 'in_progress', 'completed').optional(),
});

export interface CreateTaskDto {
    title: string;
    description?: string | null;
    status?: 'pending' | 'in_progress' | 'completed';
    priority?: 'low' | 'medium' | 'high';
}

export interface UpdateTaskDto {
    title?: string;
    description?: string | null;
    status?: 'pending' | 'in_progress' | 'completed';
    priority?: 'low' | 'medium' | 'high';
}