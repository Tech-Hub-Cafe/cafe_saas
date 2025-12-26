import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuCategory } from './entities/menu-category.entity';
import { MenuItem } from './entities/menu-item.entity';

@Injectable()
export class MenuService {
  constructor(
    @InjectRepository(MenuCategory)
    private categoriesRepository: Repository<MenuCategory>,
    @InjectRepository(MenuItem)
    private itemsRepository: Repository<MenuItem>,
  ) {}

  // Categories
  async createCategory(
    tenantId: string,
    data: {
      name: string;
      description?: string;
      display_order?: number;
    },
  ): Promise<MenuCategory> {
    const category = this.categoriesRepository.create({
      tenant_id: tenantId,
      ...data,
    });
    return this.categoriesRepository.save(category);
  }

  async getCategories(tenantId: string): Promise<MenuCategory[]> {
    return this.categoriesRepository.find({
      where: { tenant_id: tenantId, is_active: true },
      relations: ['items'],
      order: { display_order: 'ASC', name: 'ASC' },
    });
  }

  async updateCategory(
    tenantId: string,
    id: string,
    data: Partial<MenuCategory>,
  ): Promise<MenuCategory> {
    await this.categoriesRepository.update(
      { id, tenant_id: tenantId },
      data,
    );
    return this.categoriesRepository.findOne({
      where: { id, tenant_id: tenantId },
    });
  }

  async deleteCategory(tenantId: string, id: string): Promise<void> {
    await this.categoriesRepository.delete({ id, tenant_id: tenantId });
  }

  // Menu Items
  async createItem(
    tenantId: string,
    data: {
      category_id?: string;
      name: string;
      description?: string;
      price: number;
      image_url?: string;
      display_order?: number;
    },
  ): Promise<MenuItem> {
    const item = this.itemsRepository.create({
      tenant_id: tenantId,
      ...data,
    });
    return this.itemsRepository.save(item);
  }

  async getItems(tenantId: string, categoryId?: string): Promise<MenuItem[]> {
    const where: any = { tenant_id: tenantId, is_available: true };
    if (categoryId) {
      where.category_id = categoryId;
    }

    return this.itemsRepository.find({
      where,
      relations: ['category'],
      order: { display_order: 'ASC', name: 'ASC' },
    });
  }

  async getItem(tenantId: string, id: string): Promise<MenuItem> {
    const item = await this.itemsRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['category'],
    });
    if (!item) {
      throw new NotFoundException('Menu item not found');
    }
    return item;
  }

  async updateItem(
    tenantId: string,
    id: string,
    data: Partial<MenuItem>,
  ): Promise<MenuItem> {
    await this.itemsRepository.update({ id, tenant_id: tenantId }, data);
    return this.getItem(tenantId, id);
  }

  async deleteItem(tenantId: string, id: string): Promise<void> {
    await this.itemsRepository.delete({ id, tenant_id: tenantId });
  }

  // Public menu (for customer ordering)
  async getPublicMenu(tenantId: string): Promise<any> {
    const categories = await this.getCategories(tenantId);
    const items = await this.getItems(tenantId);

    return categories.map((category) => ({
      ...category,
      items: items.filter((item) => item.category_id === category.id),
    }));
  }
}

