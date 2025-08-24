import 'express-session';
import { UserSessionData } from './auth-type';

declare module 'express-session' {
  interface SessionData {
    user: UserSessionData;
  }
}
