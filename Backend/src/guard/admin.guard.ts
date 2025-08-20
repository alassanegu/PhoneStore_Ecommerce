import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserRole } from '../users/user.entity';

@Injectable()
export class AdminGuard extends JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // D'abord, vérifier l'authentification JWT
    const jwtResult = await super.canActivate(context);
    
    if (!jwtResult) {
      return false;
    }
    
    // Ensuite, vérifier le rôle admin
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    const isAdmin = user && user.role === 'ROLE_ADMIN';
    
    if (!isAdmin) {
      throw new ForbiddenException('Access denied: Admin role required');
    }
    
    return true;
  }
}