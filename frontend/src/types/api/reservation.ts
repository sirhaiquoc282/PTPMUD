import type { Pagination, UpdateResponse } from './global';

// Room in a reservation
export interface ReservationRoom {
  roomId: string;  // MongoDB ObjectID string
  pricePerNight: number;
}

// Service in a reservation
export interface ReservationService {
  serviceId: string;  // MongoDB ObjectID string
  quantity: number;
  unitPrice: number;
}

// Reservation interface for creation
export interface Reservation {
  guestId: string;  // MongoDB ObjectID string
  checkInDate: string; // DateOnly format: YYYY-MM-DD
  checkOutDate: string; // DateOnly format: YYYY-MM-DD
  rooms: ReservationRoom[];
  services: ReservationService[];
  status?: 'Pending' | 'Reserved' | 'CheckedIn' | 'CheckedOut' | 'Confirmed' | 'Cancelled' | 'Completed';
}

// Response of successful reservation creation and getById
export interface ReservationResponse extends Reservation {
  id: string;  // MongoDB ObjectID string
  bookingCode?: string; // Mã đặt phòng
  reservationDate: string; // DateTime format
  totalCost: number;
  deposit?: number;
  actualCheckIn?: string;
  actualCheckOut?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  notes?: string;
}

// Response of successful get all reservations
export interface ReservationsResponse extends Pagination {
  items: ReservationResponse[];
}

// Response of successful reservation update
export type UpdateReservationResponse = UpdateResponse<ReservationResponse>;