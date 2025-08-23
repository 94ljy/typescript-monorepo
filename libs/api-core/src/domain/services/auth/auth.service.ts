import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaClient } from '../../../database/prisma';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaClient) {}

  async signup(data: { name: string; email: string; password: string }) {
    // Hash the password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user and auth in a transaction
    return this.prisma.$transaction(async (tx) => {
      const existingAuth = await tx.auth.findUnique({
        where: { email: data.email },
      });

      if (existingAuth) {
        throw new BadRequestException('Email already in use');
      }

      const existingUser = await tx.user.findUnique({
        where: { name: data.name },
      });

      if (existingUser) {
        throw new BadRequestException('Name already in use');
      }

      // Create user
      const user = await tx.user.create({
        data: {
          name: data.name,
        },
      });

      // Create auth record linked to user
      const auth = await tx.auth.create({
        data: {
          email: data.email,
          password: hashedPassword,
          userId: user.id,
        },
        include: {
          user: true,
        },
      });

      // Return user data without password
      return {
        id: auth.user.id,
        name: auth.user.name,
        email: auth.email,
        createdAt: auth.user.createdAt,
      };
    });
  }

  async login(email: string, password: string) {
    // Find user by email
    const auth = await this.prisma.auth.findUnique({
      where: { email },
      include: { user: true },
    });

    // If user doesn't exist or password is invalid
    if (!auth || !(await bcrypt.compare(password, auth.password))) {
      throw new BadRequestException('Invalid email or password');
    }

    // Create login time once
    const loginTime = new Date();

    // Update last login time
    await this.prisma.auth.update({
      where: { id: auth.id },
      data: { lastLoginAt: loginTime },
    });

    // Return user data with last login time
    return {
      id: auth.user.id,
      name: auth.user.name,
      email: auth.email,
      lastLoginAt: loginTime,
    };
  }
}
