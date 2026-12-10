import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { UsersService } from '../../users/users.service';

interface RawJwtPayload {
  sub: number;
  email: string;
  role: string;
  tokenVersion?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: RawJwtPayload): Promise<JwtUserPayload> {
    try {
      const user = await this.usersService.findByIdForAuth(payload.sub);
      if (!user.isActive) {
        throw new UnauthorizedException('Akun Anda telah dinonaktifkan');
      }
      if (
        typeof payload.tokenVersion !== 'number' ||
        payload.tokenVersion !== (user.tokenVersion ?? 0)
      ) {
        throw new UnauthorizedException('Sesi telah berakhir');
      }
      return {
        id: user.id,
        email: user.email,
        role: user.role,
      };
    } catch {
      throw new UnauthorizedException('Token tidak valid atau sesi berakhir');
    }
  }
}
