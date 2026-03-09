import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import Redis from 'ioredis';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import { EnvironmentVariables } from '../../../config/env.interface';
import { CacheKey } from '../../../common/constants/cache-keys.constant';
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
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly redis: Redis;

  constructor(
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {
    const secret = configService.get<string>('JWT_ACCESS_SECRET');
    if (!secret) {
      throw new Error('JWT_ACCESS_SECRET is not defined');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });

    this.redis = new Redis({
      host: configService.get<string>('REDIS_HOST') ?? 'localhost',
      port: configService.get<number>('REDIS_PORT') ?? 6379,
      password: configService.get<string>('REDIS_PASSWORD') ?? undefined,
    });
  }

  async validate(payload: JwtPayloadFromToken): Promise<JwtPayload> {
    const { sub, email, role, jti } = payload;

    // Check if token is blacklisted
    const isBlacklisted = await this.redis.get(CacheKey.blacklist(jti));
    if (isBlacklisted) {
      throw new UnauthorizedException('Token has been revoked');
    }

    const validRole = role === 'admin' ? Role.ADMIN : Role.CUSTOMER;

    return {
      sub,
      email,
      role: validRole,
      jti,
      iat: payload.iat,
      exp: payload.exp,
    };
  }
}
