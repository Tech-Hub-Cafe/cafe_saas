import { Injectable, NotFoundException, Inject, Optional, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { UsageService } from '../usage/usage.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @Optional() @Inject(forwardRef(() => UsageService))
    private usageService?: UsageService,
  ) {}

  async create(data: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(data);
    const savedUser = await this.usersRepository.save(user);

    // Update staff count if user has tenant
    if (savedUser.tenant_id && this.usageService) {
      const count = await this.countByTenant(savedUser.tenant_id);
      await this.usageService.trackStaffCount(savedUser.tenant_id, count);
    }

    return savedUser;
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string, tenantId?: string): Promise<User | null> {
    const where: any = { email };
    if (tenantId !== undefined) {
      where.tenant_id = tenantId;
    }
    return this.usersRepository.findOne({ where, relations: ['tenant'] });
  }

  async findByTenant(tenantId: string): Promise<User[]> {
    return this.usersRepository.find({
      where: { tenant_id: tenantId },
      relations: ['tenant'],
    });
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    await this.usersRepository.update(id, data);
    return this.findOne(id);
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.usersRepository.update(id, { last_login: new Date() });
  }

  async delete(id: string): Promise<void> {
    const user = await this.findOne(id);
    const tenantId = user.tenant_id;

    await this.usersRepository.delete(id);

    // Update staff count if user had tenant
    if (tenantId && this.usageService) {
      const count = await this.countByTenant(tenantId);
      await this.usageService.trackStaffCount(tenantId, count);
    }
  }

  async countByTenant(tenantId: string): Promise<number> {
    return this.usersRepository.count({ where: { tenant_id: tenantId } });
  }
}

