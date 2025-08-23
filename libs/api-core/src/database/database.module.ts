import { Module } from '@nestjs/common';
import { PrismaClient } from './prisma';

@Module({
  providers: [
    {
      provide: PrismaClient,
      useFactory: () => {
        const prisma = new PrismaClient();
        return prisma;
      },
    },
  ],
  exports: [PrismaClient],
})
export class DatabaseModule {}
