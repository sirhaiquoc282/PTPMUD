import { Request, Response } from 'express';
import { EmployeeService } from '../services/employeeService';

const employeeService = new EmployeeService();

export const getAllEmployees = async (req: Request, res: Response): Promise<void> => {
  try {
    const pageNumber = parseInt(req.query.pageNumber as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const result = await employeeService.getAll(pageNumber, pageSize);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch employees' });
  }
};

export const getEmployeeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const employee = await employeeService.getById(id);
    if (!employee) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }
    res.json(employee);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch employee' });
  }
};

export const createEmployee = async (req: Request, res: Response): Promise<void> => {
  try {
    const employee = await employeeService.create(req.body);
    res.status(201).json(employee);
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create employee' });
  }
};

export const updateEmployee = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const employee = await employeeService.update(id, req.body);
    res.json({ status: 200, message: 'Employee updated successfully', data: employee });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update employee' });
  }
};

export const deleteEmployee = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id;
    const deleted = await employeeService.delete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Employee not found' });
      return;
    }
    res.json({ status: 200, message: 'Employee deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete employee' });
  }
};

