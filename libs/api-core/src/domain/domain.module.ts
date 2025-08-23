import { Module } from '@nestjs/common';
import { AuthService } from './services/auth/auth.service';
import { DatabaseModule } from '../database';

@Module({
  imports: [DatabaseModule],
  providers: [AuthService],
  exports: [AuthService],
})
export class DomainModule {}
