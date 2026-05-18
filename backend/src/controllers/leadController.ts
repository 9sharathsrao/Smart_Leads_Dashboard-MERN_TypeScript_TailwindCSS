import { Response, NextFunction } from 'express';
import { FilterQuery } from 'mongoose';
import Lead, { ILeadDocument } from '../models/Lead';
import { AuthRequest, LeadFilters, LeadStatus, LeadSource } from '../types';
import { createError } from '../middleware/errorHandler';
import { convertLeadsToCSV } from '../utils/csv';

export const getLeads = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      status,
      source,
      search,
      sortBy = 'latest',
      page = '1',
      limit = '10',
    } = req.query as Record<string, string>;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const filter: FilterQuery<ILeadDocument> = {};

    // Role-based access: sales users only see their own leads
    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    if (status && ['New', 'Contacted', 'Qualified', 'Lost'].includes(status)) {
      filter.status = status as LeadStatus;
    }

    if (source && ['Website', 'Instagram', 'Referral'].includes(source)) {
      filter.source = source as LeadSource;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const sortOrder = sortBy === 'oldest' ? 1 : -1;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limitNum)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .lean(),
      Lead.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.status(200).json({
      success: true,
      data: { leads },
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!lead) {
      return next(createError('Lead not found.', 404));
    }

    if (req.user?.role === 'sales' && lead.createdBy.toString() !== req.user.id) {
      return next(createError('Access denied.', 403));
    }

    res.status(200).json({ success: true, data: { lead } });
  } catch (error) {
    next(error);
  }
};

export const createLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, status, source, notes, assignedTo } = req.body;

    const lead = await Lead.create({
      name,
      email,
      status: status || 'New',
      source,
      notes,
      assignedTo: assignedTo || null,
      createdBy: req.user!.id,
    });

    await lead.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: { lead },
    });
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return next(createError('Lead not found.', 404));
    }

    if (req.user?.role === 'sales' && lead.createdBy.toString() !== req.user.id) {
      return next(createError('Access denied.', 403));
    }

    const allowedFields = ['name', 'email', 'status', 'source', 'notes', 'assignedTo'];
    const updates: Partial<ILeadDocument> = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        (updates as Record<string, unknown>)[field] = req.body[field];
      }
    });

    const updatedLead = await Lead.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: { lead: updatedLead },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return next(createError('Lead not found.', 404));
    }

    if (req.user?.role === 'sales' && lead.createdBy.toString() !== req.user.id) {
      return next(createError('Access denied.', 403));
    }

    await Lead.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Lead deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const exportLeadsCSV = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filter: FilterQuery<ILeadDocument> = {};

    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const { status, source, search } = req.query as Record<string, string>;

    if (status) filter.status = status as LeadStatus;
    if (source) filter.source = source as LeadSource;
    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const leads = await Lead.find(filter).sort({ createdAt: -1 }).lean();
    const csv = convertLeadsToCSV(leads as ILeadDocument[]);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

export const getLeadStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filter: FilterQuery<ILeadDocument> = {};
    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const [statusStats, sourceStats, total] = await Promise.all([
      Lead.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Lead.aggregate([
        { $match: filter },
        { $group: { _id: '$source', count: { $sum: 1 } } },
      ]),
      Lead.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: { total, statusStats, sourceStats },
    });
  } catch (error) {
    next(error);
  }
};
