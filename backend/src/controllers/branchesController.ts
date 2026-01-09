import { Request, Response } from 'express';
import { BranchService } from '../services/branchService';

const branchService = new BranchService();

export const getAllBranches = async (req: Request, res: Response): Promise<void> => {
  try {
    const pageNumber = parseInt(req.query.pageNumber as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const result = await branchService.getAll(pageNumber, pageSize);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch branches' });
  }
};

export const getBranchById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const branch = await branchService.getById(id);
    if (!branch) {
      res.status(404).json({ message: 'Branch not found' });
      return;
    }
    res.json(branch);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch branch' });
  }
};

export const createBranch = async (req: Request, res: Response): Promise<void> => {
  try {
    const branch = await branchService.create(req.body);
    res.status(201).json(branch);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create branch' });
  }
};

export const updateBranch = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const branch = await branchService.update(id, req.body);
    res.json({ status: 200, message: 'Branch updated successfully', data: branch });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update branch' });
  }
};

export const deleteBranch = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const deleted = await branchService.delete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Branch not found' });
      return;
    }
    res.json({ status: 200, message: 'Branch deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete branch' });
  }
};

