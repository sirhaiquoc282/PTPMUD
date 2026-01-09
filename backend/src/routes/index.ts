import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import * as authController from '../controllers/authController';
import * as roomsController from '../controllers/roomsController';
import * as guestsController from '../controllers/guestsController';
import * as branchesController from '../controllers/branchesController';
import * as employeesController from '../controllers/employeesController';
import * as reservationsController from '../controllers/reservationsController';
import * as servicesController from '../controllers/servicesController';
import * as roomTypesController from '../controllers/roomTypesController';
import * as reportsController from '../controllers/reportsController';

const router = Router();

// Auth routes (public)
router.post('/auth/login', authController.login);
router.post('/auth/refresh', authenticateToken, authController.refresh);
router.post('/auth/logout', authenticateToken, authController.logout);

// Protected routes
router.get('/rooms', authenticateToken, roomsController.getAllRooms);
router.get('/rooms/available', authenticateToken, roomsController.getAvailableRooms);
router.get('/rooms/:id', authenticateToken, roomsController.getRoomById);
router.post('/rooms', authenticateToken, roomsController.createRoom);
router.put('/rooms/:id', authenticateToken, roomsController.updateRoom);
router.patch('/rooms/:id/clean', authenticateToken, roomsController.markRoomCleaned);
router.delete('/rooms/:id', authenticateToken, roomsController.deleteRoom);

router.get('/guests', authenticateToken, guestsController.getAllGuests);
router.get('/guests/:id', authenticateToken, guestsController.getGuestById);
router.get('/guests/:id/reservations', authenticateToken, guestsController.getGuestReservationHistory);
router.post('/guests', authenticateToken, guestsController.createGuest);
router.put('/guests/:id', authenticateToken, guestsController.updateGuest);
router.delete('/guests/:id', authenticateToken, guestsController.deleteGuest);

router.get('/branches', authenticateToken, branchesController.getAllBranches);
router.get('/branches/:id', authenticateToken, branchesController.getBranchById);
router.post('/branches', authenticateToken, branchesController.createBranch);
router.put('/branches/:id', authenticateToken, branchesController.updateBranch);
router.delete('/branches/:id', authenticateToken, branchesController.deleteBranch);

router.get('/employees', authenticateToken, employeesController.getAllEmployees);
router.get('/employees/:id', authenticateToken, employeesController.getEmployeeById);
router.post('/employees', authenticateToken, employeesController.createEmployee);
router.put('/employees/:id', authenticateToken, employeesController.updateEmployee);
router.delete('/employees/:id', authenticateToken, employeesController.deleteEmployee);

router.get('/reservations', authenticateToken, reservationsController.getAllReservations);
router.get('/reservations/search', authenticateToken, reservationsController.searchReservations);
router.get('/reservations/:id', authenticateToken, reservationsController.getReservationById);
router.post('/reservations', authenticateToken, reservationsController.createReservation);
router.put('/reservations/:id', authenticateToken, reservationsController.updateReservation);
router.patch('/reservations/:id/status', authenticateToken, reservationsController.updateReservationStatus);
router.post('/reservations/:id/check-in', authenticateToken, reservationsController.checkInReservation);
router.post('/reservations/:id/check-out', authenticateToken, reservationsController.checkOutReservation);
router.post('/reservations/:id/services', authenticateToken, reservationsController.addServiceToReservation);
router.post('/reservations/:id/payment', authenticateToken, reservationsController.processPayment);
router.post('/reservations/auto-cancel-expired', authenticateToken, reservationsController.autoCancelExpiredReservations);
router.delete('/reservations/:id', authenticateToken, reservationsController.deleteReservation);

router.get('/services', authenticateToken, servicesController.getAllServices);
router.get('/services/:id', authenticateToken, servicesController.getServiceById);
router.post('/services', authenticateToken, servicesController.createService);
router.put('/services/:id', authenticateToken, servicesController.updateService);
router.delete('/services/:id', authenticateToken, servicesController.deleteService);

router.get('/room-types', authenticateToken, roomTypesController.getAllRoomTypes);
router.get('/room-types/:id', authenticateToken, roomTypesController.getRoomTypeById);

// Reports
router.get('/reports/revenue', authenticateToken, reportsController.getRevenueReport);
router.get('/reports/occupancy', authenticateToken, reportsController.getOccupancyRate);
router.get('/reports/top-services', authenticateToken, reportsController.getTopServices);
router.get('/reports/outstanding-debts', authenticateToken, reportsController.getOutstandingDebts);

export default router;

