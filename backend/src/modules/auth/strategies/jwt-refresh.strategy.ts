import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { EnvironmentVariables } from '../../../config/env.interface';
import { Role } from '../../../common/enums/role.enum';

interface JwtPayloadFromToken {
  sub: string;
  email: string;
  role: string;
  jti: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(configService: ConfigService<EnvironmentVariables>) {
    const secret = configService.get<string>('JWT_REFRESH_SECRET');
    if (!secret) {
      throw new Error('JWT_REFRESH_SECRET is not defined');
    }

    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  validate(payload: JwtPayloadFromToken): JwtPayload {
    const validRole = payload.role === 'admin' ? Role.ADMIN : Role.CUSTOMER;

    return {
      sub: payload.sub,
      email: payload.email,
      role: validRole,
      jti: payload.jti,
      iat: payload.iat,
      exp: payload.exp,
    };
  }
}
