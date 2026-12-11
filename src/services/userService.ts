import { AppDataSource } from '../config/data-source';
import { User, UserRole, UserGender } from '../entities/User';
import { NotFoundError, ConflictError } from '../utils/errors';
import bcrypt from 'bcrypt';
import { createLogger } from '../utils/logger';

const logger = createLogger('UserService');
const userRepository = AppDataSource.getRepository(User);

interface FindAllOptions {
    page: number;
    limit: number;
    sort: string;
    order: 'ASC' | 'DESC';
}

interface CreateUserInput {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    isActive?: boolean;
    isVerified?: boolean;
    age?: number;
    gender?: UserGender | null;
}

export class UserService {
    static async findAll(options: FindAllOptions): Promise<[User[], number]> {
        const { page, limit, sort, order } = options;
        const skip = (page - 1) * limit;

        return userRepository.findAndCount({
            select: ['id', 'name', 'email', 'role', 'isActive', 'isVerified', 'age', 'gender', 'createdAt', 'updatedAt'],
            order: { [sort]: order },
            skip,
            take: limit,
        });
    }

    static async findById(id: number): Promise<User> {
        const user = await userRepository.findOne({
            where: { id },
            select: ['id', 'name', 'email', 'role', 'isActive', 'isVerified', 'age', 'gender', 'createdAt', 'updatedAt'],
        });

        if (!user) {
            throw new NotFoundError('User', id);
        }

        return user;
    }

    static async create(data: CreateUserInput): Promise<User> {
        const normalizedEmail = data.email.trim().toLowerCase();

        const existing = await userRepository.findOne({
            where: { email: normalizedEmail },
        });

        if (existing) {
            throw new ConflictError('A user with this email already exists');
        }

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const user = userRepository.create({
            name: data.name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: data.role ?? 'user',
            isActive: data.isActive ?? true,
            isVerified: data.isVerified ?? true,
            ...(data.age !== undefined ? { age: data.age } : {}),
            ...(data.gender !== undefined ? { gender: data.gender } : {}),
        });

        const savedUser = await userRepository.save(user);
        delete (savedUser as any).password;

        return savedUser;
    }

    static async update(id: number, data: Partial<User>): Promise<User> {
        const user = await userRepository.findOne({ where: { id } });

        if (!user) {
            throw new NotFoundError('User', id);
        }

        if (data.email && data.email !== user.email) {
            const existing = await userRepository.findOne({
                where: { email: data.email },
            });

            if (existing) {
                throw new ConflictError('A user with this email already exists');
            }
        }

        Object.assign(user, data);
        const updated = await userRepository.save(user);
        delete (updated as any).password;
        return updated;
    }

    static async delete(id: number): Promise<void> {
        const user = await userRepository.findOne({ where: { id } });

        if (!user) {
            throw new NotFoundError('User', id);
        }

        await userRepository.remove(user);
    }
}