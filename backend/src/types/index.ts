export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  email: string;
  roles: string[];
}

export interface PaginatedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface CreateRoomRequest {
  branchId: string;  // MongoDB ObjectID string
  roomTypeId: string;  // MongoDB ObjectID string
  roomNumber: string;
  status: number;
  floor: number;
}

export interface UpdateRoomRequest {
  roomTypeId: string;  // MongoDB ObjectID string
  roomNumber: string;
  status: number;
  floor: number;
}

export interface CreateReservationRequest {
  guestId: string;  // MongoDB ObjectID string
  checkInDate: string;
  checkOutDate: string;
  status?: string;
  rooms: ReservationRoomRequest[];
  services: ReservationServiceRequest[];
}

export interface UpdateReservationRequest {
  guestId?: string;  // MongoDB ObjectID string
  checkInDate?: string;
  checkOutDate?: string;
  status?: string;
  rooms?: ReservationRoomRequest[];
  services?: ReservationServiceRequest[];
}

export interface ReservationRoomRequest {
  roomId: string;  // MongoDB ObjectID string
  pricePerNight: number;
}

export interface ReservationServiceRequest {
  serviceId: string;  // MongoDB ObjectID string
  quantity: number;
  unitPrice: number;
}

export interface JwtPayload {
  email: string;
  role: string;
  userId: string;
}

