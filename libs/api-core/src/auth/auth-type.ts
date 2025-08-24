export interface UserSessionData {
  userId: string;
}

export const SESSION_MIDDLEWARE_SYMBOL = Symbol('SessionMiddleware');

export const PUBLIC_SYMBOL = Symbol('Public');
