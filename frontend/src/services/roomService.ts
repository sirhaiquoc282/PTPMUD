import type { CreateRoomRequest, RoomResponse, RoomsResponse, UpdateRoomRequest, UpdateRoomResponse, CreateRoomResponse } from '@/types/api/room';
import type { DeleteResponse } from '@/types/api/global';
import axiosInstance from '../lib/axios';
import { isAxiosError } from 'axios';
import { logger } from '@/utils/logger';

export const roomService = {
  getAll: async (pageNumber = 1, pageSize = 10): Promise<RoomsResponse> => {
    try {
      logger().info('Fetching all rooms', { pageNumber, pageSize });
      const response = await axiosInstance.get('/rooms', {
        params: { pageNumber, pageSize }
      });
      logger().info('Successfully fetched all rooms');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch rooms', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
      }
      throw error;
    }
  },

  getById: async (id: string): Promise<RoomResponse> => {
    try {
      logger().info('Fetching room by ID', { id });
      const response = await axiosInstance.get(`/rooms/${id}`);
      logger().info('Successfully fetched room', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch room', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
      }
      throw error;
    }
  },

  create: async (room: CreateRoomRequest): Promise<CreateRoomResponse> => {
    try {
      logger().info('Creating new room');
      const response = await axiosInstance.post('/rooms', room);
      logger().info('Successfully created room', { id: response.data.data.id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to create room', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
      }
      throw error;
    }
  },

  update: async (id: string, room: UpdateRoomRequest): Promise<UpdateRoomResponse> => {
    try {
      logger().info('Updating room', { id });
      const response = await axiosInstance.put(`/rooms/${id}`, room);
      logger().info('Successfully updated room', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to update room', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
      }
      throw error;
    }
  },

  delete: async (id: string): Promise<DeleteResponse> => {
    try {
      logger().info('Deleting room', { id });
      const response = await axiosInstance.delete(`/rooms/${id}`);
      logger().info('Successfully deleted room', { id });
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to delete room', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
      }
      throw error;
    }
  },

  getAvailableRooms: async (
    checkInDate: string,
    checkOutDate: string,
    roomTypeId?: string,
    numberOfGuests?: number
  ): Promise<RoomsResponse> => {
    try {
      logger().info('Fetching available rooms', { checkInDate, checkOutDate, roomTypeId, numberOfGuests });
      const params: Record<string, string> = {
        checkInDate,
        checkOutDate,
      };
      if (roomTypeId) {
        params.roomTypeId = roomTypeId;
      }
      if (numberOfGuests) {
        params.numberOfGuests = numberOfGuests.toString();
      }
      const response = await axiosInstance.get('/rooms/available', { params });
      logger().info('Successfully fetched available rooms');
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to fetch available rooms', {
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to fetch available rooms');
      }
      throw error;
    }
  },

  markRoomCleaned: async (id: string): Promise<RoomResponse> => {
    try {
      logger().info('Marking room as cleaned', { id });
      const response = await axiosInstance.patch(`/rooms/${id}/clean`);
      logger().info('Successfully marked room as cleaned', { id });
      return response.data.data;
    } catch (error) {
      if (isAxiosError(error)) {
        logger().error('Failed to mark room as cleaned', {
          id,
          status: error.response?.status,
          message: error.response?.data?.message
        });
        throw new Error(error.response?.data?.message || 'Failed to mark room as cleaned');
      }
      throw error;
    }
  }
};