
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { jwtConstants } from './constants';
import { ConfigService } from '@nestjs/config';

export type UserPayload = {
  userId: string;
  username: string;
  role: string;
}
export type RequestWithUser = {
  user: UserPayload;
}
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor( private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET! || configService.get<string>('JWT_SECRET') || jwtConstants.secret,

    });
  }

  async validate(payload: UserPayload) {
    return { userId: payload.userId, username: payload.username, role: payload.role };
  }
}
