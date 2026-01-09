import { Request, Response } from 'express';
import { RoomService } from '../services/roomService';

const roomService = new RoomService();

export const getAllRooms = async (req: Request, res: Response): Promise<void> => {
  try {
    const pageNumber = parseInt(req.query.pageNumber as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const result = await roomService.getAll(pageNumber, pageSize);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch rooms' });
  }
};

export const getRoomById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const room = await roomService.getById(id);
    if (!room) {
      res.status(404).json({ message: 'Room not found' });
      return;
    }
    res.json(room);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch room' });
  }
};

export const createRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const room = await roomService.create(req.body);
    res.status(201).json({
      status: 201,
      message: 'Room created successfully',
      data: room,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create room' });
  }
};

export const updateRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const room = await roomService.update(id, req.body);
    res.json({
      status: 200,
      message: 'Room updated successfully',
      data: room,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update room' });
  }
};

export const deleteRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const deleted = await roomService.delete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Room not found' });
      return;
    }
    res.json({ status: 200, message: 'Room deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete room' });
  }
};

export const markRoomCleaned = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const room = await roomService.markRoomCleaned(id);
    res.json({ status: 200, message: 'Room marked as cleaned successfully', data: room });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to mark room as cleaned' });
  }
};

export const getAvailableRooms = async (req: Request, res: Response): Promise<void> => {
  try {
    const checkInDate = req.query.checkInDate as string;
    const checkOutDate = req.query.checkOutDate as string;
    const roomTypeId = req.query.roomTypeId as string | undefined;
    const numberOfGuests = req.query.numberOfGuests
      ? parseInt(req.query.numberOfGuests as string)
      : undefined;

    if (!checkInDate || !checkOutDate) {
      res.status(400).json({ message: 'checkInDate and checkOutDate are required' });
      return;
    }

    const rooms = await roomService.getAvailableRooms(
      checkInDate,
      checkOutDate,
      roomTypeId,
      numberOfGuests
    );
    res.json({ items: rooms });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch available rooms' });
  }
};

