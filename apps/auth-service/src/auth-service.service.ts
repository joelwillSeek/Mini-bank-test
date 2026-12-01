import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { PrismaService } from './prisma.service.js';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

@Injectable()
export class AuthServiceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private async hash(password: string) {
    const salt = randomBytes(16);
    const key = await scryptAsync(password, salt, 64);
    return `${salt.toString('hex')}:${key.toString('hex')}`;
  }

  private async verifyPassword(password: string, stored: string) {
    const [saltHex, keyHex] = stored.split(':');
    const key = await scryptAsync(password, Buffer.from(saltHex, 'hex'), 64);
    const expected = Buffer.from(keyHex, 'hex');
    return key.length === expected.length && timingSafeEqual(key, expected);
  }

  async register(data: { email: string; password: string }) {
    if (!data.password || data.password.length < 8) {
      throw new RpcException('Password must be at least 8 characters');
    }
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) throw new RpcException('Email already registered');

    const user = await this.prisma.user.create({
      data: { email: data.email, passwordHash: await this.hash(data.password) },
    });
    return { id: user.id, email: user.email };
  }

  async login(data: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    // Same error for unknown email and wrong password: do not reveal which.
    if (!user || !(await this.verifyPassword(data.password, user.passwordHash))) {
      throw new RpcException('Invalid credentials');
    }
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
    });
    return { accessToken };
  }

  async verify(token: string) {
    try {
      return await this.jwt.verifyAsync<{ sub: string; email: string }>(token);
    } catch {
      throw new RpcException('Invalid or expired token');
    }
  }
}
