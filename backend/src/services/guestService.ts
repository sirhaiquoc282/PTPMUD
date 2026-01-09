import prisma from '../config/database';
import { PaginatedResponse } from '../types';

export class GuestService {
  async getAll(pageNumber?: number, pageSize?: number): Promise<PaginatedResponse<any>> {
    if (pageNumber && pageSize) {
      const skip = (pageNumber - 1) * pageSize;
      const [items, totalCount] = await Promise.all([
        prisma.guest.findMany({
          skip,
          take: pageSize,
        }),
        prisma.guest.count(),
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

    const items = await prisma.guest.findMany();
    const totalCount = items.length;

    return {
      items,
      pageNumber: 1,
      pageSize: totalCount,
      totalPages: 1,
      totalCount,
      hasPreviousPage: false,
      hasNextPage: false,
    };
  }

  async getById(id: string) {
    return await prisma.guest.findUnique({
      where: { id },
    });
  }

  async create(data: any) {
    // Convert gender string to Int: "Male" -> 0, "Female" -> 1
    let gender: number;
    if (typeof data.gender === 'string') {
      gender = data.gender === 'Male' ? 0 : 1;
    } else {
      gender = data.gender;
    }

    // Convert idProofType string to Int: "Passport" -> 0, "DriverLicense" -> 1, "NationalId" -> 2
    let idProofType: number;
    if (typeof data.idProofType === 'string') {
      const idProofTypeMap: { [key: string]: number } = {
        'Passport': 0,
        'DriverLicense': 1,
        'NationalId': 2
      };
      idProofType = idProofTypeMap[data.idProofType] ?? 0;
    } else {
      idProofType = data.idProofType;
    }

    return await prisma.guest.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        gender,
        idProofType,
        idProofNumber: data.idProofNumber,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address || null,
        guestType: data.guestType || 'Regular',
        loyaltyPoints: 0,
      },
    });
  }

  async update(id: string, data: any) {
    // Convert gender string to Int: "Male" -> 0, "Female" -> 1
    let gender: number | undefined;
    if (data.gender !== undefined) {
      if (typeof data.gender === 'string') {
        gender = data.gender === 'Male' ? 0 : 1;
      } else {
        gender = data.gender;
      }
    }

    // Convert idProofType string to Int: "Passport" -> 0, "DriverLicense" -> 1, "NationalId" -> 2
    let idProofType: number | undefined;
    if (data.idProofType !== undefined) {
      if (typeof data.idProofType === 'string') {
        const idProofTypeMap: { [key: string]: number } = {
          'Passport': 0,
          'DriverLicense': 1,
          'NationalId': 2
        };
        idProofType = idProofTypeMap[data.idProofType] ?? 0;
      } else {
        idProofType = data.idProofType;
      }
    }

    const updateData: any = {};
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (gender !== undefined) updateData.gender = gender;
    if (idProofType !== undefined) updateData.idProofType = idProofType;
    if (data.idProofNumber !== undefined) updateData.idProofNumber = data.idProofNumber;
    if (data.email !== undefined) updateData.email = data.email || null;
    if (data.phone !== undefined) updateData.phone = data.phone || null;
    if (data.address !== undefined) updateData.address = data.address || null;
    if (data.guestType !== undefined) updateData.guestType = data.guestType;

    return await prisma.guest.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Get reservation history for a guest
   */
  async getReservationHistory(guestId: string) {
    const reservations = await prisma.reservation.findMany({
      where: { guestId },
      include: {
        reservationRooms: {
          include: {
            room: true,
          },
        },
        reservationServices: {
          include: {
            service: true,
          },
        },
      },
      orderBy: {
        reservationDate: 'desc',
      },
    });

    return reservations.map((r) => ({
      id: r.id,
      bookingCode: r.bookingCode,
      checkInDate: r.checkInDate.toISOString().split('T')[0],
      checkOutDate: r.checkOutDate.toISOString().split('T')[0],
      status: r.status,
      totalCost: r.totalCost,
      rooms: r.reservationRooms.map((rr) => ({
        roomNumber: rr.room.roomNumber,
        pricePerNight: rr.pricePerNight,
      })),
    }));
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.guest.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}

