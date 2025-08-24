import { SetMetadata } from '@nestjs/common';
import { PUBLIC_SYMBOL } from './auth-type';

export const Public = () => SetMetadata(PUBLIC_SYMBOL, true);
