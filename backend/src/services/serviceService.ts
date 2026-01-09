import prisma from '../config/database';
import { PaginatedResponse } from '../types';

export class ServiceService {
  async getAll(pageNumber: number, pageSize: number, branchId?: string): Promise<PaginatedResponse<any>> {
    const skip = (pageNumber - 1) * pageSize;
    const where = branchId ? { branchId } : {};  // branchId is already a string (ObjectID)

    const [items, totalCount] = await Promise.all([
      prisma.service.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          branch: true,
        },
      }),
      prisma.service.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      items,
      pageNumber,
      pageSize,
      totalPages,
      totalCount,
      hasPreviousPage: pageNumber > 1,
      hasNextPage: pageNumber < totalPages,
    };
  }

  async getById(id: string) {
    return await prisma.service.findUnique({
      where: { id },
      include: {
        branch: true,
      },
    });
  }

  async create(data: any) {
    // Validate branchId
    if (!data.branchId || data.branchId === '0' || data.branchId === 'null' || data.branchId === 'undefined') {
      throw new Error('Branch ID is required');
    }

    return await prisma.service.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        branchId: data.branchId,  // Already a string (ObjectID)
      },
      include: {
        branch: true,
      },
    });
  }

  async update(id: string, data: any) {
    return await prisma.service.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        branchId: data.branchId ? data.branchId : undefined,  // Already a string (ObjectID)
      },
      include: {
        branch: true,
      },
    });
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.service.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}

