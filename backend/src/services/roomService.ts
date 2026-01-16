import prisma from '../config/database';
import { PaginatedResponse, CreateRoomRequest, UpdateRoomRequest } from '../types';

export class RoomService {
  async getAll(pageNumber: number, pageSize: number): Promise<PaginatedResponse<any>> {
    const skip = (pageNumber - 1) * pageSize;
    const [items, totalCount] = await Promise.all([
      prisma.room.findMany({
        skip,
        take: pageSize,
        include: {
          branch: true,
          roomType: true,
        },
      }),
      prisma.room.count(),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      items: items.map((room) => ({
        id: room.id,
        branchId: room.branchId,
        branchName: room.branch.name,
        roomTypeId: room.roomTypeId,
        roomTypeName: room.roomType.name,
        basePrice: room.roomType.basePrice,
        capacity: room.roomType.capacity,
        roomNumber: room.roomNumber,
        status: room.status,
        floor: room.floor,
      })),
      pageNumber,
      pageSize,
      totalPages,
      totalCount,
      hasPreviousPage: pageNumber > 1,
      hasNextPage: pageNumber < totalPages,
    };
  }

  async getById(id: string) {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        branch: true,
        roomType: true,
      },
    });

    if (!room) return null;

    return {
      id: room.id,
      branchId: room.branchId,
      branchName: room.branch.name,
      roomTypeId: room.roomTypeId,
      roomTypeName: room.roomType.name,
      basePrice: room.roomType.basePrice,
      capacity: room.roomType.capacity,
      roomNumber: room.roomNumber,
      status: room.status,
      floor: room.floor,
    };
  }

  async create(data: CreateRoomRequest) {
    const room = await prisma.room.create({
      data: {
        branchId: data.branchId,  // Already a string (ObjectID)
        roomTypeId: data.roomTypeId,  // Already a string (ObjectID)
        roomNumber: data.roomNumber,
        status: data.status,
        floor: data.floor,
      },
      include: {
        branch: true,
        roomType: true,
      },
    });

    return {
      id: room.id,
      branchId: room.branchId,
      branchName: room.branch.name,
      roomTypeId: room.roomTypeId,
      roomTypeName: room.roomType.name,
      basePrice: room.roomType.basePrice,
      capacity: room.roomType.capacity,
      roomNumber: room.roomNumber,
      status: room.status,
      floor: room.floor,
    };
  }

  async update(id: string, data: UpdateRoomRequest) {
    const room = await prisma.room.update({
      where: { id },
      data: {
        roomTypeId: data.roomTypeId,  // Already a string (ObjectID)
        roomNumber: data.roomNumber,
        status: data.status,
        floor: data.floor,
      },
      include: {
        branch: true,
        roomType: true,
      },
    });

    return {
      id: room.id,
      branchId: room.branchId,
      branchName: room.branch.name,
      roomTypeId: room.roomTypeId,
      roomTypeName: room.roomType.name,
      basePrice: room.roomType.basePrice,
      capacity: room.roomType.capacity,
      roomNumber: room.roomNumber,
      status: room.status,
      floor: room.floor,
    };
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.room.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get available rooms for a date range and optional room type
   * A room is available if:
   * 1. Room status is Available (0)
   * 2. Room is not booked in any reservation that overlaps with the date range
   */
  async getAvailableRooms(
    checkInDate: string,
    checkOutDate: string,
    roomTypeId?: string,
    numberOfGuests?: number
  ): Promise<any[]> {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    // Get all rooms with their reservations
    const rooms = await prisma.room.findMany({
      where: {
        status: 0, // Only Available rooms
        ...(roomTypeId && { roomTypeId }),
      },
      include: {
        branch: true,
        roomType: true,
        reservationRooms: {
          include: {
            reservation: true,
          },
        },
      },
    });

    // Filter rooms that are not booked during the date range
    const availableRooms = rooms.filter((room) => {
      // Check if room has any overlapping reservations
      const hasOverlap = room.reservationRooms.some((rr) => {
        const reservation = rr.reservation;
        const resCheckIn = new Date(reservation.checkInDate);
        const resCheckOut = new Date(reservation.checkOutDate);

        // Check if reservation overlaps with requested dates
        // Overlap exists if: resCheckIn < checkOut && resCheckOut > checkIn
        // Exclude reservations that are already finished (CheckedOut, Cancelled)
        const isFinished = 
          reservation.status === 'CheckedOut' ||
          reservation.status === 'Cancelled';

        const overlaps =
          resCheckIn < checkOut &&
          resCheckOut > checkIn &&
          !isFinished;

        return overlaps;
      });

      // Check capacity if numberOfGuests is provided
      const meetsCapacity = numberOfGuests
        ? room.roomType.capacity >= numberOfGuests
        : true;

      return !hasOverlap && meetsCapacity;
    });

    return availableRooms.map((room) => ({
      id: room.id,
      branchId: room.branchId,
      branchName: room.branch.name,
      roomTypeId: room.roomTypeId,
      roomTypeName: room.roomType.name,
      basePrice: room.roomType.basePrice,
      capacity: room.roomType.capacity,
      roomNumber: room.roomNumber,
      status: room.status,
      floor: room.floor,
    }));
  }

  async markRoomCleaned(id: string): Promise<any> {
    const room = await prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new Error('Room not found');
    }

    if (room.status !== 3) {
      throw new Error('Room is not in Cleaning status');
    }

    const updated = await prisma.room.update({
      where: { id },
      data: { status: 0 }, // Available
      include: {
        branch: true,
        roomType: true,
      },
    });

    return {
      id: updated.id,
      branchId: updated.branchId,
      branchName: updated.branch.name,
      roomTypeId: updated.roomTypeId,
      roomTypeName: updated.roomType.name,
      basePrice: updated.roomType.basePrice,
      capacity: updated.roomType.capacity,
      roomNumber: updated.roomNumber,
      status: updated.status,
      floor: updated.floor,
    };
  }
}

