import { PrismaClient } from '../../database/prisma';
export declare class AuthService {
    private prisma;
    constructor(prisma: PrismaClient);
    signup(data: {
        name: string;
        email: string;
        password: string;
    }): Promise<{
        id: string;
        name: string;
        email: string;
        createdAt: Date;
    }>;
    login(email: string, password: string): Promise<{
        id: string;
        name: string;
        email: string;
        lastLoginAt: Date;
    }>;
}
