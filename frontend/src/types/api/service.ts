import type { Pagination, UpdateResponse } from './global';

// Service interface for creation and update
export interface Service {
  name: string;
  description: string;
  price: number;
  branchId: string;  // MongoDB ObjectID string
}

// Response of successful service creation and getById
export interface ServiceResponse extends Service {
  id: string;  // MongoDB ObjectID string
}

// Response of successful get all services
export interface ServicesResponse extends Pagination {
  items: ServiceResponse[];
}

// Response of successful service update
export type UpdateServiceResponse = UpdateResponse<ServiceResponse>;

