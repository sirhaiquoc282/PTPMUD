import type { RoomType } from '@/types/api/roomType';
import axiosInstance from '../lib/axios';
import { isAxiosError } from 'axios';
import { logger } from '@/utils/logger';

export const roomTypeService = {
  getAll: async (): Promise<RoomType[]> => {
    try {
      logger().info('Fetching all room types');
      const response = await axiosInstance.get('/room-types');
      logger().info('Successfully fetched all room types');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch room types', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch room types');
      }
      throw error;
    }
  },

  getById: async (id: string): Promise<RoomType> => {
    try {
      logger().info('Fetching room type by ID', { id });
      const response = await axiosInstance.get(`/room-types/${id}`);
      logger().info('Successfully fetched room type', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch room type', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch room type');
      }
      throw error;
    }
  },
};

