import prisma from '../config/database';
import { PaginatedResponse } from '../types';

export class BranchService {
  async getAll(pageNumber: number, pageSize: number): Promise<PaginatedResponse<any>> {
    const skip = (pageNumber - 1) * pageSize;
    const [items, totalCount] = await Promise.all([
      prisma.branch.findMany({
        skip,
        take: pageSize,
      }),
      prisma.branch.count(),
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
    return await prisma.branch.findUnique({
      where: { id },
    });
  }

  async create(data: any) {
    return await prisma.branch.create({
      data,
    });
  }

  async update(id: string, data: any) {
    return await prisma.branch.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.branch.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}

