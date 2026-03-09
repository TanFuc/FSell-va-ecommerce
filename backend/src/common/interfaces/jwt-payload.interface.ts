import { Role } from '../enums/role.enum';

export interface JwtPayload {
  sub: string; // userId
  email: string;
  role: Role;
  jti: string; // unique token id for blacklisting
  iat?: number;
  exp?: number;
}
