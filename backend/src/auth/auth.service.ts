import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { TenantsService } from '../tenants/tenants.service';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/entities/user.entity';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  tenant_id?: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    role: string;
    tenant_id?: string;
    first_name?: string;
    last_name?: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private tenantsService: TenantsService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.is_active) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return null;
    }

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    return user;
  }

  async login(user: User): Promise<AuthResponse> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenant_id: user.tenant_id || undefined,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        tenant_id: user.tenant_id || undefined,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    };
  }

  async registerTenant(data: {
    cafe_name: string;
    owner_email: string;
    password: string;
    owner_first_name?: string;
    owner_last_name?: string;
  }): Promise<AuthResponse> {
    // Check if email already exists
    const existingUser = await this.usersService.findByEmail(data.owner_email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Create tenant
    const tenant = await this.tenantsService.create({
      name: data.cafe_name,
      owner_email: data.owner_email,
      trial_days: 7, // Default trial period
    });

    // Create owner user
    const passwordHash = await bcrypt.hash(data.password, 10);
    const owner = await this.usersService.create({
      tenant_id: tenant.id,
      email: data.owner_email,
      password_hash: passwordHash,
      role: UserRole.OWNER,
      first_name: data.owner_first_name,
      last_name: data.owner_last_name,
      is_active: true,
    });

    // Return auth response
    return this.login(owner);
  }

  async createSuperAdmin(email: string, password: string): Promise<User> {
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('Super admin already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    return this.usersService.create({
      email,
      password_hash: passwordHash,
      role: UserRole.SUPER_ADMIN,
      is_active: true,
    });
  }
}

