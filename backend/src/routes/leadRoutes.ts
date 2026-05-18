import { Router } from 'express';
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  exportLeadsCSV,
  getLeadStats,
} from '../controllers/leadController';
import { authenticate, authorize } from '../middleware/auth';
import {
  leadCreateValidation,
  leadUpdateValidation,
  leadQueryValidation,
} from '../middleware/validation';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', leadQueryValidation, getLeads);
router.get('/stats', getLeadStats);
router.get('/export/csv', exportLeadsCSV);
router.get('/:id', getLeadById);
router.post('/', leadCreateValidation, createLead);
router.put('/:id', leadUpdateValidation, updateLead);
router.delete('/:id', authorize('admin', 'sales'), deleteLead);

export default router;
