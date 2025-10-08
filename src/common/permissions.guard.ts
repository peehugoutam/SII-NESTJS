import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UsersService } from '../users/users.service';
import { Request } from 'express';

export const PERMISSION_KEY = 'permission';

export const Permission = (permission: string) => {
  return (target: object, key: string | symbol, descriptor?: any) => {
    Reflect.defineMetadata(
      PERMISSION_KEY,
      permission,
      descriptor?.value || key,
    );
  };
};

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService,
  ) { }

  canActivate(context: ExecutionContext): boolean {
    const permission = this.reflector.get<string>(
      PERMISSION_KEY,
      context.getHandler(),
    );
    if (!permission) return true; // no permission required

    const request: Request = context.switchToHttp().getRequest();
    const userId = Number(request.headers['authorization']);
    if (!userId)
      throw new ForbiddenException('Authorization header is required');

    const user = this.usersService.findById(userId);
    if (!user) throw new ForbiddenException('User not found');

    const rolesWithPermissions = {
      ADMIN: ['CREATE', 'VIEW', 'EDIT', 'DELETE'],
      PERSONAL: [],
      VIEWER: ['VIEW'],
    };

    // Check if any of user's roles grant the required permission
    const hasPermission = user.roles.some((role) =>
      rolesWithPermissions[role]?.includes(permission),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        'ERROR: Not allowed to perform action due to insufficient permissions.',
      );
    }

    return true;
  }
}
