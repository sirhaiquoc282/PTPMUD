import type { Pagination, UpdateResponse } from './global';

// Room in a reservation (for creation)
export interface ReservationRoom {
  roomId: string;  // MongoDB ObjectID string
  pricePerNight: number;
}

// Room in a reservation response (with full details)
export interface ReservationRoomResponse {
  roomId: string;  // MongoDB ObjectID string
  roomNumber?: string;  // Room number
  branchName?: string;  // Branch name
  pricePerNight: number;
}

// Service in a reservation (for creation)
export interface ReservationService {
  serviceId: string;  // MongoDB ObjectID string
  quantity: number;
  unitPrice: number;
}

// Service in a reservation response (with full details)
export interface ReservationServiceResponse {
  serviceId: string;  // MongoDB ObjectID string
  serviceName?: string;  // Service name
  quantity: number;
  unitPrice: number;
  status?: string;
}

// Reservation interface for creation
export interface Reservation {
  guestId: string;  // MongoDB ObjectID string
  checkInDate: string; // DateOnly format: YYYY-MM-DD
  checkOutDate: string; // DateOnly format: YYYY-MM-DD
  rooms: ReservationRoom[];
  services: ReservationService[];
  status?: 'Pending' | 'Reserved' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
}

// Response of successful reservation creation and getById
export interface ReservationResponse {
  id: string;  // MongoDB ObjectID string
  guestId: string;  // MongoDB ObjectID string
  guestName?: string; // Guest full name
  guestPhone?: string; // Guest phone number
  checkInDate: string; // DateOnly format: YYYY-MM-DD
  checkOutDate: string; // DateOnly format: YYYY-MM-DD
  reservationDate: string; // DateTime format
  status?: 'Pending' | 'Reserved' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  bookingCode?: string; // Mã đặt phòng
  totalCost: number;
  deposit?: number;
  actualCheckIn?: string;
  actualCheckOut?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  notes?: string;
  rooms: ReservationRoomResponse[];  // Full room details in response
  services: ReservationServiceResponse[];  // Full service details in response
}

// Response of successful get all reservations
export interface ReservationsResponse extends Pagination {
  items: ReservationResponse[];
}

// Response of successful reservation update
export type UpdateReservationResponse = UpdateResponse<ReservationResponse>;