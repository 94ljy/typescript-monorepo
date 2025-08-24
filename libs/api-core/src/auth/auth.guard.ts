import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PUBLIC_SYMBOL } from './auth-type';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();

    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_SYMBOL, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    if (request.session.user) {
      return true;
    }

    return false;
  }
}
