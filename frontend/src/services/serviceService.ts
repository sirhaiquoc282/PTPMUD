import type { 
  Service, 
  ServiceResponse, 
  ServicesResponse, 
  UpdateServiceResponse 
} from '@/types/api/service';
import type { DeleteResponse } from '@/types/api/global';
import axiosInstance from '../lib/axios';
import { isAxiosError } from 'axios';
import { logger } from '@/utils/logger';

export const serviceService = {
  getAll: async (pageNumber = 1, pageSize = 10, branchId?: string): Promise<ServicesResponse> => {
    try {
      logger().info('Fetching all services', { pageNumber, pageSize, branchId });
      const params: Record<string, string> = {
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString()
      };
      if (branchId) {
        params.branchId = branchId;  // Already a string (ObjectID)
      }
      const response = await axiosInstance.get('/services', { params });
      logger().info('Successfully fetched all services');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch services', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch services');
      }
      throw error;
    }
  },

  getById: async (id: string): Promise<ServiceResponse> => {
    try {
      logger().info('Fetching service by ID', { id });
      const response = await axiosInstance.get(`/services/${id}`);
      logger().info('Successfully fetched service', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch service', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch service');
      }
      throw error;
    }
  },

  create: async (service: Service): Promise<ServiceResponse> => {
    try {
      logger().info('Creating new service');
      const response = await axiosInstance.post('/services', service);
      logger().info('Successfully created service', { id: response.data.id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to create service', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to create service');
      }
      throw error;
    }
  },

  update: async (id: string, service: Partial<Service>): Promise<UpdateServiceResponse> => {
    try {
      logger().info('Updating service', { id });
      const response = await axiosInstance.put(`/services/${id}`, service);
      logger().info('Successfully updated service', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to update service', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to update service');
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<DeleteResponse> => {
    try {
      logger().info('Deleting service', { id });
      const response = await axiosInstance.delete(`/services/${id}`);
      logger().info('Successfully deleted service', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to delete service', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to delete service');
      }
      throw error;
    }
  }
};

