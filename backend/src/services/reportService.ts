import prisma from '../config/database';

export class ReportService {
  /**
   * Get revenue report by date range
   */
  async getRevenueReport(startDate: Date, endDate: Date) {
    const reservations = await prisma.reservation.findMany({
      where: {
        reservationDate: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          in: ['CheckedOut', 'Completed'],
        },
      },
      include: {
        reservationRooms: true,
        reservationServices: true,
      },
    });

    const totalRevenue = reservations.reduce((sum, r) => sum + (r.totalCost || 0), 0);
    const totalReservations = reservations.length;
    const averageRevenue = totalReservations > 0 ? totalRevenue / totalReservations : 0;

    // Revenue by day
    const revenueByDay: Record<string, number> = {};
    reservations.forEach((r) => {
      const date = r.reservationDate.toISOString().split('T')[0];
      revenueByDay[date] = (revenueByDay[date] || 0) + (r.totalCost || 0);
    });

    return {
      totalRevenue,
      totalReservations,
      averageRevenue,
      revenueByDay,
      period: {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      },
    };
  }

  /**
   * Get occupancy rate
   */
  async getOccupancyRate(startDate: Date, endDate: Date) {
    const totalRooms = await prisma.room.count();
    
    const reservations = await prisma.reservation.findMany({
      where: {
        checkInDate: {
          lte: endDate,
        },
        checkOutDate: {
          gte: startDate,
        },
        status: {
          not: 'Cancelled',
        },
      },
      include: {
        reservationRooms: true,
      },
    });

    // Calculate occupied room nights
    let occupiedRoomNights = 0;
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const totalRoomNights = totalRooms * days;

    reservations.forEach((reservation) => {
      const checkIn = new Date(Math.max(reservation.checkInDate.getTime(), startDate.getTime()));
      const checkOut = new Date(Math.min(reservation.checkOutDate.getTime(), endDate.getTime()));
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      occupiedRoomNights += reservation.reservationRooms.length * nights;
    });

    const occupancyRate = totalRoomNights > 0 ? (occupiedRoomNights / totalRoomNights) * 100 : 0;

    return {
      occupancyRate: Math.round(occupancyRate * 100) / 100,
      occupiedRoomNights,
      totalRoomNights,
      period: {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      },
    };
  }

  /**
   * Get top services
   */
  async getTopServices(startDate: Date, endDate: Date, limit: number = 10) {
    const reservationServices = await prisma.reservationService.findMany({
      where: {
        reservation: {
          reservationDate: {
            gte: startDate,
            lte: endDate,
          },
          status: {
            not: 'Cancelled',
          },
        },
        status: {
          not: 'Cancelled',
        },
      },
      include: {
        service: true,
      },
    });

    const serviceStats: Record<string, { name: string; count: number; revenue: number }> = {};

    reservationServices.forEach((rs) => {
      const serviceId = rs.serviceId;
      if (!serviceStats[serviceId]) {
        serviceStats[serviceId] = {
          name: rs.service.name,
          count: 0,
          revenue: 0,
        };
      }
      serviceStats[serviceId].count += rs.quantity;
      serviceStats[serviceId].revenue += rs.unitPrice * rs.quantity;
    });

    const topServices = Object.values(serviceStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);

    return topServices;
  }

  /**
   * Get outstanding debts
   */
  async getOutstandingDebts() {
    const reservations = await prisma.reservation.findMany({
      where: {
        paymentStatus: {
          in: ['Unpaid', 'Partial'],
        },
        status: {
          in: ['CheckedOut', 'Completed'],
        },
      },
      include: {
        guest: true,
      },
    });

    const debts = reservations.map((r) => {
      const paid = r.deposit || 0;
      const total = r.totalCost || 0;
      const outstanding = total - paid;

      return {
        reservationId: r.id,
        bookingCode: r.bookingCode,
        guestName: `${r.guest.firstName} ${r.guest.lastName}`,
        totalCost: total,
        paidAmount: paid,
        outstandingAmount: outstanding,
        checkOutDate: r.checkOutDate.toISOString().split('T')[0],
      };
    });

    const totalOutstanding = debts.reduce((sum, d) => sum + d.outstandingAmount, 0);

    return {
      totalOutstanding,
      debts,
    };
  }
}

