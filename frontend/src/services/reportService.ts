import axiosInstance from '../lib/axios';
import { isAxiosError } from 'axios';
import { logger } from '@/utils/logger';

export const reportService = {
  getRevenueReport: async (startDate: string, endDate: string) => {
    try {
      logger().info('Fetching revenue report', { startDate, endDate });
      const response = await axiosInstance.get('/reports/revenue', {
        params: { startDate, endDate }
      });
      logger().info('Successfully fetched revenue report');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch revenue report', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch revenue report');
      }
      throw error;
    }
  },

  getOccupancyRate: async (startDate: string, endDate: string) => {
    try {
      logger().info('Fetching occupancy rate', { startDate, endDate });
      const response = await axiosInstance.get('/reports/occupancy', {
        params: { startDate, endDate }
      });
      logger().info('Successfully fetched occupancy rate');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch occupancy rate', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch occupancy rate');
      }
      throw error;
    }
  },

  getTopServices: async (startDate: string, endDate: string, limit: number = 10) => {
    try {
      logger().info('Fetching top services', { startDate, endDate, limit });
      const response = await axiosInstance.get('/reports/top-services', {
        params: { startDate, endDate, limit }
      });
      logger().info('Successfully fetched top services');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch top services', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch top services');
      }
      throw error;
    }
  },

  getOutstandingDebts: async () => {
    try {
      logger().info('Fetching outstanding debts');
      const response = await axiosInstance.get('/reports/outstanding-debts');
      logger().info('Successfully fetched outstanding debts');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch outstanding debts', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch outstanding debts');
      }
      throw error;
    }
  }
};

