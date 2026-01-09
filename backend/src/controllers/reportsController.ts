import { Request, Response } from 'express';
import { ReportService } from '../services/reportService';

const reportService = new ReportService();

export const getRevenueReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date();
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();
    
    // Set end date to end of day
    endDate.setHours(23, 59, 59, 999);
    
    const report = await reportService.getRevenueReport(startDate, endDate);
    res.json(report);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to generate revenue report' });
  }
};

export const getOccupancyRate = async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date();
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();
    
    endDate.setHours(23, 59, 59, 999);
    
    const report = await reportService.getOccupancyRate(startDate, endDate);
    res.json(report);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to generate occupancy report' });
  }
};

export const getTopServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date();
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();
    const limit = parseInt(req.query.limit as string) || 10;
    
    endDate.setHours(23, 59, 59, 999);
    
    const services = await reportService.getTopServices(startDate, endDate, limit);
    res.json({ items: services });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to generate top services report' });
  }
};

export const getOutstandingDebts = async (req: Request, res: Response): Promise<void> => {
  try {
    const report = await reportService.getOutstandingDebts();
    res.json(report);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to generate outstanding debts report' });
  }
};

