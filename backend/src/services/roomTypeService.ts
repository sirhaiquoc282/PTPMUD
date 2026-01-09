import prisma from '../config/database';

export class RoomTypeService {
  async getAll() {
    return await prisma.roomType.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  async getById(id: string) {
    return await prisma.roomType.findUnique({
      where: { id },
    });
  }
}

