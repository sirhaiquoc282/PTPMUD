import prisma from '../config/database';
import { PaginatedResponse } from '../types';

export class EmployeeService {
  async getAll(pageNumber: number, pageSize: number): Promise<PaginatedResponse<any>> {
    const skip = (pageNumber - 1) * pageSize;
    const [items, totalCount] = await Promise.all([
      prisma.employee.findMany({
        skip,
        take: pageSize,
        include: {
          branch: true,
        },
      }),
      prisma.employee.count(),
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
    return await prisma.employee.findUnique({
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

    return await prisma.employee.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        branchId: data.branchId,  // Already a string (ObjectID)
        hireDate: new Date(data.hireDate),
        position: data.position,
        userId: data.userId ? String(data.userId) : null,
      },
      include: {
        branch: true,
      },
    });
  }

  async update(id: string, data: any) {
    return await prisma.employee.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        branchId: data.branchId ? data.branchId : undefined,  // Already a string (ObjectID)
        hireDate: data.hireDate ? new Date(data.hireDate) : undefined,
        position: data.position,
        userId: data.userId !== undefined ? (data.userId ? String(data.userId) : null) : undefined,
      },
      include: {
        branch: true,
      },
    });
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.employee.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}

