import type { 
  Reservation, 
  ReservationResponse, 
  ReservationsResponse, 
  UpdateReservationResponse 
} from '@/types/api/reservation';
import type { DeleteResponse } from '@/types/api/global';
import axiosInstance from '../lib/axios';
import { isAxiosError } from 'axios';
import { logger } from '@/utils/logger';

export const reservationService = {
  getAll: async (pageNumber = 1, pageSize = 10): Promise<ReservationsResponse> => {
    try {
      logger().info('Fetching all reservations', { pageNumber, pageSize });
      const response = await axiosInstance.get('/reservations', {
        params: { pageNumber, pageSize }
      });
      logger().info('Successfully fetched all reservations');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch reservations', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch reservations');
      }
      throw error;
    }
  },

  getById: async (id: string): Promise<ReservationResponse> => {
    try {
      logger().info('Fetching reservation by ID', { id });
      const response = await axiosInstance.get(`/reservations/${id}`);
      logger().info('Successfully fetched reservation', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch reservation', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch reservation');
      }
      throw error;
    }
  },

  create: async (reservation: Reservation): Promise<ReservationResponse> => {
    try {
      logger().info('Creating new reservation');
      const response = await axiosInstance.post('/reservations', reservation);
      logger().info('Successfully created reservation', { id: response.data.id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to create reservation', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to create reservation');
      }
      throw error;
    }
  },

  update: async (id: string, reservation: Partial<Reservation>): Promise<UpdateReservationResponse> => {
    try {
      logger().info('Updating reservation', { id });
      const response = await axiosInstance.put(`/reservations/${id}`, reservation);
      logger().info('Successfully updated reservation', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to update reservation', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to update reservation');
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<DeleteResponse> => {
    try {
      logger().info('Deleting reservation', { id });
      const response = await axiosInstance.delete(`/reservations/${id}`);
      logger().info('Successfully deleted reservation', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to delete reservation', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to delete reservation');
      }
      throw error;
    }
  },

  updateStatus: async (id: string, status: string): Promise<UpdateReservationResponse> => {
    try {
      logger().info('Updating reservation status', { id, status });
      const response = await axiosInstance.patch(`/reservations/${id}/status`, { status });
      logger().info('Successfully updated reservation status', { id, status });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to update reservation status', {
          id,
          status,
          statusCode: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to update reservation status');
      }
      throw error;
    }
  },

  search: async (query: string): Promise<{ items: any[] }> => {
    try {
      logger().info('Searching reservations', { query });
      const response = await axiosInstance.get('/reservations/search', {
        params: { q: query }
      });
      logger().info('Successfully searched reservations');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to search reservations', {
          query,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to search reservations');
      }
      throw error;
    }
  },

  checkIn: async (id: string, data: { deposit?: number; notes?: string }): Promise<any> => {
    try {
      logger().info('Checking in reservation', { id });
      const response = await axiosInstance.post(`/reservations/${id}/check-in`, data);
      logger().info('Successfully checked in reservation', { id });
      return response.data.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to check in reservation', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to check in reservation');
      }
      throw error;
    }
  },

  checkOut: async (id: string, paymentMethod?: string): Promise<any> => {
    try {
      logger().info('Checking out reservation', { id });
      const response = await axiosInstance.post(`/reservations/${id}/check-out`, { paymentMethod });
      logger().info('Successfully checked out reservation', { id });
      return response.data.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to check out reservation', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to check out reservation');
      }
      throw error;
    }
  },

  addService: async (id: string, serviceId: string, quantity: number): Promise<any> => {
    try {
      logger().info('Adding service to reservation', { id, serviceId, quantity });
      const response = await axiosInstance.post(`/reservations/${id}/services`, {
        serviceId,
        quantity
      });
      logger().info('Successfully added service to reservation', { id });
      return response.data.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to add service to reservation', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to add service');
      }
      throw error;
    }
  },

  processPayment: async (id: string, amount: number, paymentMethod: string): Promise<any> => {
    try {
      logger().info('Processing payment', { id, amount, paymentMethod });
      const response = await axiosInstance.post(`/reservations/${id}/payment`, {
        amount,
        paymentMethod
      });
      logger().info('Successfully processed payment', { id });
      return response.data.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to process payment', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to process payment');
      }
      throw error;
    }
  },

  autoCancelExpired: async (): Promise<any> => {
    try {
      logger().info('Auto-cancelling expired reservations');
      const response = await axiosInstance.post('/reservations/auto-cancel-expired');
      logger().info('Successfully auto-cancelled expired reservations');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to auto-cancel expired reservations', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to auto-cancel expired reservations');
      }
      throw error;
    }
  }
};