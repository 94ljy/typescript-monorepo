import { Module } from '@nestjs/common';
import { DomainModule } from 'src/domain';
import session from 'express-session';
import { SESSION_MIDDLEWARE_SYMBOL } from './auth-type';

@Module({
  imports: [DomainModule],
  providers: [
    {
      provide: SESSION_MIDDLEWARE_SYMBOL,
      useFactory: (): ReturnType<typeof session> => {
        return session({
          secret: 'your-secret-key',
          resave: false,
          saveUninitialized: false,
        });
      },
    },
  ],
})
export class AuthModule {}
