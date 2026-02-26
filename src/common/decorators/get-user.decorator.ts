import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '@prisma/client';

// Evita acceder a req.user.property manualmente en cada handler.
// Uso: @GetUser() user: User | @GetUser('id') userId: string
export const GetUser = createParamDecorator(
  (property: keyof User | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: User = request.user;

    return property ? user?.[property] : user;
  },
);
