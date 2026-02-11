import { Request, Response } from 'express';
import prisma from '../utils/database.js';

// Get all services
export const getAllServices = async (req: Request, res: Response) => {
  try {
    const { isActive } = req.query;

    const where = isActive !== undefined 
      ? { isActive: isActive === 'true' } 
      : {};

    const services = await prisma.service.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json({
      success: true,
      data: services,
      count: services.length
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch services',
      message: error.message
    });
  }
};

// Get service by ID
export const getServiceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const service = await prisma.service.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: { orderItems: true }
        }
      }
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        error: 'Service not found'
      });
    }

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch service',
      message: error.message
    });
  }
};

// Create new service
export const createService = async (req: Request, res: Response) => {
  try {
    const { name, unitType, pricePerUnit, isActive } = req.body;

    // Validation
    if (!name || !unitType || !pricePerUnit) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        required: ['name', 'unitType', 'pricePerUnit']
      });
    }

    // Validate unitType
    if (!['KG', 'PCS'].includes(unitType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid unitType',
        message: 'unitType must be either KG or PCS'
      });
    }

    // Validate pricePerUnit
    if (isNaN(pricePerUnit) || pricePerUnit < 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid pricePerUnit',
        message: 'pricePerUnit must be a positive number'
      });
    }

    const service = await prisma.service.create({
      data: {
        name,
        unitType,
        pricePerUnit: parseFloat(pricePerUnit),
        isActive: isActive !== undefined ? isActive : true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to create service',
      message: error.message
    });
  }
};

// Update service
export const updateService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, unitType, pricePerUnit, isActive } = req.body;

    // Check if service exists
    const existingService = await prisma.service.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingService) {
      return res.status(404).json({
        success: false,
        error: 'Service not found'
      });
    }

    // Validate unitType if provided
    if (unitType && !['KG', 'PCS'].includes(unitType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid unitType',
        message: 'unitType must be either KG or PCS'
      });
    }

    // Validate pricePerUnit if provided
    if (pricePerUnit !== undefined && (isNaN(pricePerUnit) || pricePerUnit < 0)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid pricePerUnit',
        message: 'pricePerUnit must be a positive number'
      });
    }

    // Build update data
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (unitType !== undefined) updateData.unitType = unitType;
    if (pricePerUnit !== undefined) updateData.pricePerUnit = parseFloat(pricePerUnit);
    if (isActive !== undefined) updateData.isActive = isActive;

    const service = await prisma.service.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: service
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to update service',
      message: error.message
    });
  }
};

// Delete service (soft delete)
export const deleteService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { permanent } = req.query;

    // Check if service exists
    const existingService = await prisma.service.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: { orderItems: true }
        }
      }
    });

    if (!existingService) {
      return res.status(404).json({
        success: false,
        error: 'Service not found'
      });
    }

    // If service has order items, prevent hard delete
    if (permanent === 'true' && existingService._count.orderItems > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot permanently delete service',
        message: 'Service has associated order items. Use soft delete instead.',
        orderItemsCount: existingService._count.orderItems
      });
    }

    if (permanent === 'true') {
      // Hard delete
      await prisma.service.delete({
        where: { id: parseInt(id) }
      });

      res.status(200).json({
        success: true,
        message: 'Service permanently deleted'
      });
    } else {
      // Soft delete - set isActive to false
      const service = await prisma.service.update({
        where: { id: parseInt(id) },
        data: { isActive: false }
      });

      res.status(200).json({
        success: true,
        message: 'Service deactivated successfully',
        data: service
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete service',
      message: error.message
    });
  }
};

// Restore service (reactivate)
export const restoreService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const service = await prisma.service.update({
      where: { id: parseInt(id) },
      data: { isActive: true }
    });

    res.status(200).json({
      success: true,
      message: 'Service reactivated successfully',
      data: service
    });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Service not found'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to restore service',
      message: error.message
    });
  }
};
