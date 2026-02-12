import { Router } from 'express';
import {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  restoreService
} from '../controllers/service.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

// Apply authentication middleware to all service routes
router.use(authenticateToken);

// GET /api/services - Get all services (with optional filter)
router.get('/', getAllServices);

// GET /api/services/:id - Get service by ID
router.get('/:id', getServiceById);

// POST /api/services - Create new service
router.post('/', createService);

// PUT /api/services/:id - Update service
router.put('/:id', updateService);

// DELETE /api/services/:id - Delete service (soft delete by default)
// Add ?permanent=true for hard delete
router.delete('/:id', deleteService);

// PATCH /api/services/:id/restore - Restore (reactivate) service
router.patch('/:id/restore', restoreService);

export default router;
