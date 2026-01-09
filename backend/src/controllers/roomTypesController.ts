import { Request, Response } from 'express';
import { RoomTypeService } from '../services/roomTypeService';

const roomTypeService = new RoomTypeService();

export const getAllRoomTypes = async (req: Request, res: Response): Promise<void> => {
  try {
    const roomTypes = await roomTypeService.getAll();
    res.json(roomTypes);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch room types' });
  }
};

export const getRoomTypeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const roomType = await roomTypeService.getById(id);
    if (!roomType) {
      res.status(404).json({ message: 'Room type not found' });
      return;
    }
    res.json(roomType);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch room type' });
  }
};

