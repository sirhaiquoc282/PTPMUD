import { Request, Response } from 'express';
import { ServiceService } from '../services/serviceService';

const serviceService = new ServiceService();

export const getAllServices = async (req: Request, res: Response): Promise<void> => {
  try {
    const pageNumber = parseInt(req.query.pageNumber as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const branchId = req.query.branchId ? (req.query.branchId as string) : undefined;  // Already a string (ObjectID)
    const result = await serviceService.getAll(pageNumber, pageSize, branchId);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch services' });
  }
};

export const getServiceById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const service = await serviceService.getById(id);
    if (!service) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }
    res.json(service);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch service' });
  }
};

export const createService = async (req: Request, res: Response): Promise<void> => {
  try {
    const service = await serviceService.create(req.body);
    res.status(201).json(service);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create service' });
  }
};

export const updateService = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const service = await serviceService.update(id, req.body);
    res.json({ status: 200, message: 'Service updated successfully', data: service });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update service' });
  }
};

export const deleteService = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;  // Already a string (ObjectID)
    const deleted = await serviceService.delete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Service not found' });
      return;
    }
    res.json({ status: 200, message: 'Service deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete service' });
  }
};

