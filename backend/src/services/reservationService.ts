import prisma from '../config/database';
import { PaginatedResponse, CreateReservationRequest, UpdateReservationRequest } from '../types';

export class ReservationService {
  async getAll(pageNumber: number, pageSize: number): Promise<PaginatedResponse<any>> {
    const skip = (pageNumber - 1) * pageSize;
    const [items, totalCount] = await Promise.all([
      prisma.reservation.findMany({
        skip,
        take: pageSize,
        include: {
          guest: true,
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
      }),
      prisma.reservation.count(),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      items: items.map((reservation) => ({
        id: reservation.id,
        bookingCode: reservation.bookingCode,
        guestId: reservation.guestId,
        guestName: `${reservation.guest.firstName} ${reservation.guest.lastName}`,
        guestPhone: reservation.guest.phone,
        checkInDate: reservation.checkInDate.toISOString().split('T')[0],
        checkOutDate: reservation.checkOutDate.toISOString().split('T')[0],
        reservationDate: reservation.reservationDate.toISOString(),
        status: reservation.status,
        totalCost: reservation.totalCost,
        deposit: reservation.deposit || 0,
        paymentStatus: reservation.paymentStatus || 'Unpaid',
        paymentMethod: reservation.paymentMethod,
        rooms: reservation.reservationRooms.map((rr) => ({
          roomId: rr.roomId,
          roomNumber: rr.room?.roomNumber || '',
          pricePerNight: rr.pricePerNight,
        })),
        services: reservation.reservationServices.map((rs) => ({
          serviceId: rs.serviceId,
          serviceName: rs.service?.name || '',
          quantity: rs.quantity,
          unitPrice: rs.unitPrice,
          status: rs.status || 'Active',
        })),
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
    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: {
        guest: true,
        reservationRooms: {
          include: {
            room: {
              include: {
                branch: true,
              },
            },
          },
        },
        reservationServices: {
          include: {
            service: true,
          },
        },
      },
    });

    if (!reservation) return null;

    return {
      id: reservation.id,
      guestId: reservation.guestId,
      guestName: `${reservation.guest.firstName} ${reservation.guest.lastName}`,
      guestPhone: reservation.guest.phone,
      checkInDate: reservation.checkInDate.toISOString().split('T')[0],
      checkOutDate: reservation.checkOutDate.toISOString().split('T')[0],
      reservationDate: reservation.reservationDate.toISOString(),
      status: reservation.status,
      totalCost: reservation.totalCost,
      deposit: reservation.deposit,
      paymentMethod: reservation.paymentMethod,
      paymentStatus: reservation.paymentStatus,
      bookingCode: reservation.bookingCode,
      notes: reservation.notes,
      actualCheckIn: reservation.actualCheckIn?.toISOString(),
      actualCheckOut: reservation.actualCheckOut?.toISOString(),
      rooms: reservation.reservationRooms.map((rr) => ({
        roomId: rr.roomId,
        roomNumber: rr.room?.roomNumber || '',
        branchName: rr.room?.branch?.name || '',
        pricePerNight: rr.pricePerNight,
      })),
      services: reservation.reservationServices.map((rs) => ({
        serviceId: rs.serviceId,
        serviceName: rs.service?.name || '',
        quantity: rs.quantity,
        unitPrice: rs.unitPrice,
        status: rs.status || 'Active',
      })),
    };
  }

  /**
   * Generate unique booking code
   */
  private async generateBookingCode(): Promise<string> {
    const prefix = 'BK';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    let bookingCode = `${prefix}${timestamp}${random}`;
    
    // Ensure uniqueness
    let exists = await prisma.reservation.findUnique({
      where: { bookingCode },
    });
    
    let attempts = 0;
    while (exists && attempts < 10) {
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      bookingCode = `${prefix}${timestamp}${random}`;
      exists = await prisma.reservation.findUnique({
        where: { bookingCode },
      });
      attempts++;
    }
    
    return bookingCode;
  }

  async create(data: CreateReservationRequest) {
    // Validate guestId
    if (!data.guestId || data.guestId === '0' || data.guestId === 'null' || data.guestId === 'undefined') {
      throw new Error('Guest ID is required');
    }

    const checkInDate = new Date(data.checkInDate);
    const checkOutDate = new Date(data.checkOutDate);

    // Validate that all rooms are available for the requested date range
    for (const room of data.rooms) {
      const roomData = await prisma.room.findUnique({
        where: { id: room.roomId },
        include: {
          reservationRooms: {
            include: {
              reservation: true,
            },
          },
        },
      });

      if (!roomData) {
        throw new Error(`Room ${room.roomId} not found`);
      }

      // Check if room has any overlapping active reservations
      const hasOverlap = roomData.reservationRooms.some((rr) => {
        const reservation = rr.reservation;
        const resCheckIn = new Date(reservation.checkInDate);
        const resCheckOut = new Date(reservation.checkOutDate);

        // Exclude reservations that are already finished
        const isFinished = 
          reservation.status === 'CheckedOut' ||
          reservation.status === 'Cancelled';

        // Check if reservation overlaps with requested dates
        const overlaps =
          resCheckIn < checkOutDate &&
          resCheckOut > checkInDate &&
          !isFinished;

        return overlaps;
      });

      if (hasOverlap) {
        throw new Error(`Room ${roomData.roomNumber || room.roomId} is not available for the selected dates due to overlapping reservation`);
      }

      // Check if room status is available
      if (roomData.status !== 0) {
        throw new Error(`Room ${roomData.roomNumber || room.roomId} is not available (current status: ${roomData.status})`);
      }
    }

    // Calculate total cost
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    const roomCost = data.rooms.reduce((sum, room) => sum + room.pricePerNight * nights, 0);
    const serviceCost = data.services.reduce((sum, service) => sum + service.unitPrice * service.quantity, 0);
    const totalCost = roomCost + serviceCost;

    // Generate booking code
    const bookingCode = await this.generateBookingCode();

    const reservation = await prisma.reservation.create({
      data: {
        bookingCode,
        guestId: data.guestId,  // Already a string (ObjectID)
        checkInDate,
        checkOutDate,
        status: data.status || 'Reserved',  // Default status for front desk reservations
        totalCost,
        reservationRooms: {
          create: data.rooms.map((room) => ({
            roomId: room.roomId,  // Already a string (ObjectID)
            pricePerNight: room.pricePerNight,
          })),
        },
        reservationServices: {
          create: data.services.map((service) => ({
            serviceId: service.serviceId,  // Already a string (ObjectID)
            quantity: service.quantity,
            unitPrice: service.unitPrice,
          })),
        },
      },
      include: {
        guest: true,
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
    });

    // Update room status based on reservation status
    // Reserved -> Occupied (1)
    // Pending/Cancelled -> Available (0)
    const reservationStatus = data.status || 'Reserved';
    if (reservationStatus === 'Reserved') {
      await Promise.all(
        data.rooms.map((room) =>
          prisma.room.update({
            where: { id: room.roomId },
            data: { status: 1 }, // Occupied
          })
        )
      );
    }

    return {
      id: reservation.id,
      guestId: reservation.guestId,
      checkInDate: reservation.checkInDate.toISOString().split('T')[0],
      checkOutDate: reservation.checkOutDate.toISOString().split('T')[0],
      reservationDate: reservation.reservationDate.toISOString(),
      status: reservation.status,
      totalCost: reservation.totalCost,
      rooms: reservation.reservationRooms.map((rr) => ({
        roomId: rr.roomId,
        pricePerNight: rr.pricePerNight,
      })),
      services: reservation.reservationServices.map((rs) => ({
        serviceId: rs.serviceId,
        quantity: rs.quantity,
        unitPrice: rs.unitPrice,
      })),
    };
  }

  async update(id: string, data: UpdateReservationRequest) {
    const existing = await prisma.reservation.findUnique({
      where: { id },
      include: {
        reservationRooms: true,
        reservationServices: true,
      },
    });

    if (!existing) {
      throw new Error('Reservation not found');
    }

    // Delete existing relations
    await prisma.reservationRoom.deleteMany({
      where: { reservationId: id },
    });
    await prisma.reservationService.deleteMany({
      where: { reservationId: id },
    });

    const checkInDate = data.checkInDate ? new Date(data.checkInDate) : existing.checkInDate;
    const checkOutDate = data.checkOutDate ? new Date(data.checkOutDate) : existing.checkOutDate;

    // Recalculate total cost
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    const rooms = data.rooms || existing.reservationRooms.map((rr) => ({
      roomId: rr.roomId,  // Already a string (ObjectID)
      pricePerNight: rr.pricePerNight,
    }));
    const services = data.services || existing.reservationServices.map((rs) => ({
      serviceId: rs.serviceId,  // Already a string (ObjectID)
      quantity: rs.quantity,
      unitPrice: rs.unitPrice,
    }));

    // Validate that all rooms are available for the requested date range (excluding current reservation)
    for (const room of rooms) {
      const roomData = await prisma.room.findUnique({
        where: { id: room.roomId },
        include: {
          reservationRooms: {
            include: {
              reservation: true,
            },
          },
        },
      });

      if (!roomData) {
        throw new Error(`Room ${room.roomId} not found`);
      }

      // Check if room has any overlapping active reservations (excluding current reservation)
      const hasOverlap = roomData.reservationRooms.some((rr) => {
        // Skip the current reservation being updated
        if (rr.reservationId === id) {
          return false;
        }

        const reservation = rr.reservation;
        const resCheckIn = new Date(reservation.checkInDate);
        const resCheckOut = new Date(reservation.checkOutDate);

        // Exclude reservations that are already finished
        const isFinished = 
          reservation.status === 'CheckedOut' ||
          reservation.status === 'Cancelled';

        // Check if reservation overlaps with requested dates
        const overlaps =
          resCheckIn < checkOutDate &&
          resCheckOut > checkInDate &&
          !isFinished;

        return overlaps;
      });

      if (hasOverlap) {
        throw new Error(`Room ${roomData.roomNumber || room.roomId} is not available for the selected dates due to overlapping reservation`);
      }

      // Check if room status is available (unless it's already assigned to this reservation)
      const isAssignedToThisReservation = existing.reservationRooms.some(rr => rr.roomId === room.roomId);
      if (!isAssignedToThisReservation && roomData.status !== 0) {
        throw new Error(`Room ${roomData.roomNumber || room.roomId} is not available (current status: ${roomData.status})`);
      }
    }

    const roomCost = rooms.reduce((sum, room) => sum + room.pricePerNight * nights, 0);
    const serviceCost = services.reduce((sum, service) => sum + service.unitPrice * service.quantity, 0);
    const totalCost = roomCost + serviceCost;

    const newStatus = data.status ?? existing.status;
    const reservation = await prisma.reservation.update({
      where: { id },
      data: {
        guestId: data.guestId ?? existing.guestId,  // Already a string (ObjectID)
        checkInDate,
        checkOutDate,
        status: newStatus,
        totalCost,
        reservationRooms: {
          create: rooms.map((room) => ({
            roomId: room.roomId,  // Already a string (ObjectID)
            pricePerNight: room.pricePerNight,
          })),
        },
        reservationServices: {
          create: services.map((service) => ({
            serviceId: service.serviceId,  // Already a string (ObjectID)
            quantity: service.quantity,
            unitPrice: service.unitPrice,
          })),
        },
      },
      include: {
        guest: true,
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
    });

    // Update room status if status changed
    if (data.status && data.status !== existing.status) {
      let roomStatus: number | null = null;
      if (newStatus === 'Reserved') {
        roomStatus = 1; // Occupied
      } else if (newStatus === 'Cancelled') {
        roomStatus = 0; // Available
      } else if (newStatus === 'Pending' && existing.status === 'Reserved') {
        roomStatus = 0; // Available
      }

      if (roomStatus !== null) {
        await Promise.all(
          rooms.map((room) =>
            prisma.room.update({
              where: { id: room.roomId },
              data: { status: roomStatus },
            })
          )
        );
      }
    }

    return {
      id: reservation.id,
      guestId: reservation.guestId,
      checkInDate: reservation.checkInDate.toISOString().split('T')[0],
      checkOutDate: reservation.checkOutDate.toISOString().split('T')[0],
      reservationDate: reservation.reservationDate.toISOString(),
      status: reservation.status,
      totalCost: reservation.totalCost,
      rooms: reservation.reservationRooms.map((rr) => ({
        roomId: rr.roomId,
        pricePerNight: rr.pricePerNight,
      })),
      services: reservation.reservationServices.map((rs) => ({
        serviceId: rs.serviceId,
        quantity: rs.quantity,
        unitPrice: rs.unitPrice,
      })),
    };
  }

  async delete(id: string): Promise<boolean> {
    try {
      // Get reservation rooms before deleting
      const reservation = await prisma.reservation.findUnique({
        where: { id },
        include: {
          reservationRooms: true,
        },
      });

      if (!reservation) {
        return false;
      }

      // Delete reservation
      await prisma.reservation.delete({
        where: { id },
      });

      // Update room status back to Available (0)
      await Promise.all(
        reservation.reservationRooms.map((rr) =>
          prisma.room.update({
            where: { id: rr.roomId },
            data: { status: 0 }, // Available
          })
        )
      );

      return true;
    } catch (error) {
      return false;
    }
  }

  async updateStatus(id: string, status: string) {
    const existing = await prisma.reservation.findUnique({
      where: { id },
      include: {
        reservationRooms: true,
      },
    });

    if (!existing) {
      throw new Error('Reservation not found');
    }

    // Update reservation status
    const reservation = await prisma.reservation.update({
      where: { id },
      data: { status },
      include: {
        guest: true,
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
    });

    // Update room status based on reservation status
    // Reserved -> Occupied (1)
    // Cancelled/Pending -> Available (0)
    const oldStatus = existing.status;
    let roomStatus: number | null = null;
    
    if (status === 'Reserved') {
      roomStatus = 1; // Occupied
    } else if (status === 'Cancelled' || status === 'Pending') {
      roomStatus = 0; // Available
    }

    if (roomStatus !== null) {
      await Promise.all(
        existing.reservationRooms.map((rr) =>
          prisma.room.update({
            where: { id: rr.roomId },
            data: { status: roomStatus },
          })
        )
      );
    }

    return {
      id: reservation.id,
      bookingCode: reservation.bookingCode,
      guestId: reservation.guestId,
      checkInDate: reservation.checkInDate.toISOString().split('T')[0],
      checkOutDate: reservation.checkOutDate.toISOString().split('T')[0],
      reservationDate: reservation.reservationDate.toISOString(),
      status: reservation.status,
      totalCost: reservation.totalCost,
      deposit: reservation.deposit || 0,
      actualCheckIn: reservation.actualCheckIn?.toISOString(),
      actualCheckOut: reservation.actualCheckOut?.toISOString(),
      paymentMethod: reservation.paymentMethod,
      paymentStatus: reservation.paymentStatus || 'Unpaid',
      notes: reservation.notes,
      rooms: reservation.reservationRooms.map((rr) => ({
        roomId: rr.roomId,
        pricePerNight: rr.pricePerNight,
      })),
      services: reservation.reservationServices.map((rs) => ({
        serviceId: rs.serviceId,
        quantity: rs.quantity,
        unitPrice: rs.unitPrice,
        status: rs.status || 'Active',
      })),
    };
  }

  /**
   * Check-in a reservation
   * Updates reservation status to CheckedIn and room status to Occupied
   */
  async checkIn(id: string, deposit?: number, notes?: string) {
    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: {
        reservationRooms: true,
      },
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    if (reservation.status !== 'Reserved' && reservation.status !== 'Pending') {
      throw new Error(`Cannot check-in reservation with status: ${reservation.status}`);
    }

    // Update reservation
    const updated = await prisma.reservation.update({
      where: { id },
      data: {
        status: 'CheckedIn',
        actualCheckIn: new Date(),
        deposit: deposit || 0,
        notes: notes || reservation.notes,
      },
      include: {
        guest: true,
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
    });

    // Update room status to Occupied
    await Promise.all(
      reservation.reservationRooms.map((rr) =>
        prisma.room.update({
          where: { id: rr.roomId },
          data: { status: 1 }, // Occupied
        })
      )
    );

    return {
      id: updated.id,
      bookingCode: updated.bookingCode,
      guestId: updated.guestId,
      checkInDate: updated.checkInDate.toISOString().split('T')[0],
      checkOutDate: updated.checkOutDate.toISOString().split('T')[0],
      reservationDate: updated.reservationDate.toISOString(),
      status: updated.status,
      totalCost: updated.totalCost,
      deposit: updated.deposit || 0,
      actualCheckIn: updated.actualCheckIn?.toISOString(),
      paymentMethod: updated.paymentMethod,
      paymentStatus: updated.paymentStatus || 'Unpaid',
      notes: updated.notes,
      rooms: updated.reservationRooms.map((rr) => ({
        roomId: rr.roomId,
        pricePerNight: rr.pricePerNight,
      })),
      services: updated.reservationServices.map((rs) => ({
        serviceId: rs.serviceId,
        quantity: rs.quantity,
        unitPrice: rs.unitPrice,
        status: rs.status || 'Active',
      })),
    };
  }

  /**
   * Check-out a reservation
   * Updates reservation status to CheckedOut and room status to Cleaning
   * Calculates final bill including all services
   */
  async checkOut(id: string, paymentMethod?: string) {
    const reservation = await prisma.reservation.findUnique({
      where: { id },
      include: {
        guest: true,
        reservationRooms: {
          include: {
            room: {
              include: {
                branch: true,
              },
            },
          },
        },
        reservationServices: {
          include: {
            service: true,
          },
        },
      },
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    if (reservation.status !== 'CheckedIn') {
      throw new Error(`Cannot check-out reservation with status: ${reservation.status}`);
    }

    // Calculate total cost including all services
    const nights = Math.ceil(
      (reservation.checkOutDate.getTime() - reservation.checkInDate.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    const roomCost = reservation.reservationRooms.reduce(
      (sum, rr) => sum + rr.pricePerNight * nights,
      0
    );

    const serviceCost = reservation.reservationServices
      .filter((rs) => (rs.status || 'Active') === 'Active')
      .reduce((sum, rs) => sum + rs.unitPrice * rs.quantity, 0);

    const totalCost = roomCost + serviceCost;
    const deposit = reservation.deposit || 0;
    const finalAmount = totalCost - deposit;

    // Update reservation
    const updated = await prisma.reservation.update({
      where: { id },
      data: {
        status: 'CheckedOut',
        actualCheckOut: new Date(),
        totalCost: totalCost,
        paymentMethod: paymentMethod || reservation.paymentMethod,
        paymentStatus: finalAmount <= 0 ? 'Paid' : 'Unpaid',
      },
      include: {
        guest: true,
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
    });

    // Update room status to Cleaning
    await Promise.all(
      reservation.reservationRooms.map((rr) =>
        prisma.room.update({
          where: { id: rr.roomId },
          data: { status: 3 }, // Cleaning
        })
      )
    );

    // Update loyalty points for guest
    await this.updateLoyaltyPoints(reservation.guestId, totalCost);

    return {
      id: updated.id,
      bookingCode: updated.bookingCode,
      guestId: updated.guestId,
      guestName: `${updated.guest.firstName} ${updated.guest.lastName}`,
      guestPhone: updated.guest.phone,
      checkInDate: updated.checkInDate.toISOString().split('T')[0],
      checkOutDate: updated.checkOutDate.toISOString().split('T')[0],
      reservationDate: updated.reservationDate.toISOString(),
      status: updated.status,
      totalCost: updated.totalCost,
      deposit: updated.deposit || 0,
      finalAmount: finalAmount,
      actualCheckIn: updated.actualCheckIn?.toISOString(),
      actualCheckOut: updated.actualCheckOut?.toISOString(),
      paymentMethod: updated.paymentMethod,
      paymentStatus: updated.paymentStatus,
      notes: updated.notes,
      rooms: updated.reservationRooms.map((rr) => ({
        roomId: rr.roomId,
        roomNumber: rr.room?.roomNumber || '',
        branchName: rr.room?.branch?.name || '',
        pricePerNight: rr.pricePerNight,
      })),
      services: updated.reservationServices.map((rs) => ({
        serviceId: rs.serviceId,
        serviceName: rs.service?.name || '',
        quantity: rs.quantity,
        unitPrice: rs.unitPrice,
        status: rs.status || 'Active',
      })),
    };
  }

  /**
   * Process payment for a reservation
   */
  async processPayment(id: string, amount: number, paymentMethod: string) {
    const reservation = await prisma.reservation.findUnique({
      where: { id },
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    const totalCost = reservation.totalCost || 0;
    const deposit = reservation.deposit || 0;
    const paidAmount = deposit + amount;
    const remaining = totalCost - paidAmount;

    let paymentStatus: string;
    if (remaining <= 0) {
      paymentStatus = 'Paid';
    } else if (paidAmount > 0) {
      paymentStatus = 'Partial';
    } else {
      paymentStatus = 'Unpaid';
    }

    const updated = await prisma.reservation.update({
      where: { id },
      data: {
        deposit: paidAmount,
        paymentMethod,
        paymentStatus,
      },
      include: {
        guest: true,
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
    });

    // Create invoice if fully paid
    if (paymentStatus === 'Paid') {
      const invoiceNumber = `INV-${updated.bookingCode}-${Date.now()}`;
      await prisma.invoice.create({
        data: {
          reservationId: id,
          invoiceNumber,
          subtotal: totalCost,
          tax: 0,
          discount: 0,
          total: totalCost,
          paymentMethod,
          paymentStatus: 'Paid',
          paidAmount: totalCost,
        },
      });
    }

    return {
      id: updated.id,
      bookingCode: updated.bookingCode,
      totalCost,
      deposit: updated.deposit || 0,
      paidAmount,
      remaining,
      paymentStatus: updated.paymentStatus,
      paymentMethod: updated.paymentMethod,
    };
  }

  /**
   * Calculate and update loyalty points for guest after check-out
   * Points = totalCost / 1000 (1 point per 1000 VND)
   */
  async updateLoyaltyPoints(guestId: string, totalCost: number) {
    const pointsToAdd = Math.floor(totalCost / 1000);
    
    const guest = await prisma.guest.findUnique({
      where: { id: guestId },
    });

    if (guest) {
      const newPoints = (guest.loyaltyPoints || 0) + pointsToAdd;
      
      // Auto-upgrade to VIP if points >= 10000
      const newGuestType = newPoints >= 10000 ? 'VIP' : guest.guestType || 'Regular';

      await prisma.guest.update({
        where: { id: guestId },
        data: {
          loyaltyPoints: newPoints,
          guestType: newGuestType,
        },
      });

      return {
        pointsAdded: pointsToAdd,
        totalPoints: newPoints,
        guestType: newGuestType,
      };
    }

    return null;
  }

  /**
   * Add service to an active reservation (during stay)
   */
  async addService(reservationId: string, serviceId: string, quantity: number) {
    const reservation = await prisma.reservation.findUnique({
      where: { id: reservationId },
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    if (reservation.status !== 'CheckedIn') {
      throw new Error('Can only add services to checked-in reservations');
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      throw new Error('Service not found');
    }

    // Add service to reservation
    await prisma.reservationService.create({
      data: {
        reservationId,
        serviceId,
        quantity,
        unitPrice: service.price,
        status: 'Active',
      },
    });

    // Recalculate total cost
    const updated = await this.getById(reservationId);
    return updated;
  }

  /**
   * Search reservations by booking code, guest name, or phone number
   */
  async searchReservations(query: string): Promise<any[]> {
    const searchQuery = query.trim();
    if (!searchQuery) {
      return [];
    }

    // Fetch all reservations with guest info
    // Note: For better performance with large datasets, consider adding indexes
    // and using MongoDB text search or aggregation pipeline
    const allReservations = await prisma.reservation.findMany({
      include: {
        guest: true,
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

    // Case-insensitive filter in memory
    const lowerQuery = searchQuery.toLowerCase();
    const filtered = allReservations.filter((r) => {
      const bookingCode = (r.bookingCode || '').toLowerCase();
      const firstName = (r.guest.firstName || '').toLowerCase();
      const lastName = (r.guest.lastName || '').toLowerCase();
      const fullName = `${firstName} ${lastName}`.trim();
      const phone = (r.guest.phone || '').toLowerCase();

      return (
        bookingCode.includes(lowerQuery) ||
        firstName.includes(lowerQuery) ||
        lastName.includes(lowerQuery) ||
        fullName.includes(lowerQuery) ||
        phone.includes(lowerQuery)
      );
    });

    // Map to response format
    return filtered.map((reservation) => ({
      id: reservation.id,
      bookingCode: reservation.bookingCode,
      guestId: reservation.guestId,
      guestName: `${reservation.guest.firstName} ${reservation.guest.lastName}`,
      guestPhone: reservation.guest.phone,
      checkInDate: reservation.checkInDate.toISOString().split('T')[0],
      checkOutDate: reservation.checkOutDate.toISOString().split('T')[0],
      reservationDate: reservation.reservationDate.toISOString(),
      status: reservation.status,
      totalCost: reservation.totalCost,
      deposit: reservation.deposit || 0,
      paymentStatus: reservation.paymentStatus || 'Unpaid',
      paymentMethod: reservation.paymentMethod,
      rooms: reservation.reservationRooms.map((rr) => ({
        roomId: rr.roomId,
        roomNumber: rr.room?.roomNumber || '',
        pricePerNight: rr.pricePerNight,
      })),
      services: reservation.reservationServices.map((rs) => ({
        serviceId: rs.serviceId,
        serviceName: rs.service?.name || '',
        quantity: rs.quantity,
        unitPrice: rs.unitPrice,
        status: rs.status || 'Active',
      })),
    }));
  }

  /**
   * Auto-cancel expired reservations (check-in date has passed and status is still Pending/Reserved)
   */
  async autoCancelExpiredReservations() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Find reservations that are expired (check-in date < today and status is Pending or Reserved)
    const expiredReservations = await prisma.reservation.findMany({
      where: {
        checkInDate: {
          lt: today,
        },
        status: {
          in: ['Pending', 'Reserved'],
        },
      },
      include: {
        reservationRooms: true,
      },
    });

    let cancelledCount = 0;

    for (const reservation of expiredReservations) {
      // Update reservation status to Cancelled
      await prisma.reservation.update({
        where: { id: reservation.id },
        data: { status: 'Cancelled' },
      });

      // Update room status back to Available
      await Promise.all(
        reservation.reservationRooms.map((rr) =>
          prisma.room.update({
            where: { id: rr.roomId },
            data: { status: 0 }, // Available
          })
        )
      );

      cancelledCount++;
    }

    return {
      cancelledCount,
      message: `Cancelled ${cancelledCount} expired reservations`,
    };
  }
}

