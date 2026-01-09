import { Request, Response } from 'express';
import { GuestService } from '../services/guestService';

const guestService = new GuestService();

export const getAllGuests = async (req: Request, res: Response): Promise<void> => {
  try {
    const pageNumber = req.query.pageNumber ? parseInt(req.query.pageNumber as string) : undefined;
    const pageSize = req.query.pageSize ? parseInt(req.query.pageSize as string) : undefined;
    const result = await guestService.getAll(pageNumber, pageSize);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch guests' });
  }
};

export const getGuestById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const guest = await guestService.getById(id);
    if (!guest) {
      res.status(404).json({ message: 'Guest not found' });
      return;
    }
    res.json(guest);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch guest' });
  }
};

export const createGuest = async (req: Request, res: Response): Promise<void> => {
  try {
    const guest = await guestService.create(req.body);
    res.status(201).json(guest);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create guest' });
  }
};

export const updateGuest = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const guest = await guestService.update(id, req.body);
    res.json({ status: 200, message: 'Guest updated successfully', data: guest });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update guest' });
  }
};

export const deleteGuest = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const deleted = await guestService.delete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Guest not found' });
      return;
    }
    res.json({ status: 200, message: 'Guest deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete guest' });
  }
};

export const getGuestReservationHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const history = await guestService.getReservationHistory(id);
    res.json({ items: history });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch reservation history' });
  }
};

