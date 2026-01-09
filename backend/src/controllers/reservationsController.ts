import { Request, Response } from 'express';
import { ReservationService } from '../services/reservationService';

const reservationService = new ReservationService();

export const getAllReservations = async (req: Request, res: Response): Promise<void> => {
  try {
    const pageNumber = parseInt(req.query.pageNumber as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const result = await reservationService.getAll(pageNumber, pageSize);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch reservations' });
  }
};

export const getReservationById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const reservation = await reservationService.getById(id);
    if (!reservation) {
      res.status(404).json({ message: 'Reservation not found' });
      return;
    }
    res.json(reservation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch reservation' });
  }
};

export const createReservation = async (req: Request, res: Response): Promise<void> => {
  try {
    const reservation = await reservationService.create(req.body);
    res.status(201).json(reservation);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create reservation' });
  }
};

export const updateReservation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const reservation = await reservationService.update(id, req.body);
    res.json({ status: 200, message: 'Reservation updated successfully', data: reservation });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update reservation' });
  }
};

export const deleteReservation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const deleted = await reservationService.delete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Reservation not found' });
      return;
    }
    res.json({ status: 200, message: 'Reservation deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete reservation' });
  }
};

export const updateReservationStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    if (!status) {
      res.status(400).json({ message: 'Status is required' });
      return;
    }
    const reservation = await reservationService.updateStatus(id, status);
    res.json({ status: 200, message: 'Reservation status updated successfully', data: reservation });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update reservation status' });
  }
};

export const checkInReservation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const { deposit, notes } = req.body;
    const reservation = await reservationService.checkIn(id, deposit, notes);
    res.json({ status: 200, message: 'Check-in successful', data: reservation });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to check-in reservation' });
  }
};

export const checkOutReservation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const { paymentMethod } = req.body;
    const reservation = await reservationService.checkOut(id, paymentMethod);
    res.json({ status: 200, message: 'Check-out successful', data: reservation });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to check-out reservation' });
  }
};

export const addServiceToReservation = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const { serviceId, quantity } = req.body;
    if (!serviceId || !quantity) {
      res.status(400).json({ message: 'serviceId and quantity are required' });
      return;
    }
    const reservation = await reservationService.addService(id, serviceId, quantity);
    res.json({ status: 200, message: 'Service added successfully', data: reservation });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to add service' });
  }
};

export const searchReservations = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query.q as string;
    if (!query) {
      res.status(400).json({ message: 'Search query is required' });
      return;
    }
    const reservations = await reservationService.searchReservations(query);
    res.json({ items: reservations });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to search reservations' });
  }
};

export const processPayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const { amount, paymentMethod } = req.body;
    if (!amount || !paymentMethod) {
      res.status(400).json({ message: 'Amount and paymentMethod are required' });
      return;
    }
    const result = await reservationService.processPayment(id, amount, paymentMethod);
    res.json({ status: 200, message: 'Payment processed successfully', data: result });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to process payment' });
  }
};

export const autoCancelExpiredReservations = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await reservationService.autoCancelExpiredReservations();
    res.json({ 
      status: 200, 
      message: `Cancelled ${result.cancelledCount} expired reservations`,
      data: result 
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to cancel expired reservations' });
  }
};

