import React from 'react';
import { Lead } from '../../types';
import { Modal, Badge } from '../ui';
import { Calendar, Mail, Tag, Globe, User } from 'lucide-react';

interface LeadDetailProps {
  lead: Lead | null;
  onClose: () => void;
}

const LeadDetail: React.FC<LeadDetailProps> = ({ lead, onClose }) => {
  if (!lead) return null;

  return (
    <Modal isOpen={!!lead} onClose={onClose} title="Lead Details" size="md">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{lead.name}</h3>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
              <Mail className="w-3.5 h-3.5" />
              {lead.email}
            </p>
          </div>
          <Badge variant="status" value={lead.status}>{lead.status}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-100 dark:border-gray-700">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Source</p>
            <div className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-gray-400" />
              <Badge variant="source" value={lead.source}>{lead.source}</Badge>
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Created</p>
            <p className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-gray-400" />
              {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </p>
          </div>
          {typeof lead.createdBy === 'object' && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Created By</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <User className="w-4 h-4 text-gray-400" />
                {lead.createdBy.name}
              </p>
            </div>
          )}
          {lead.assignedTo && typeof lead.assignedTo === 'object' && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Assigned To</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-gray-400" />
                {lead.assignedTo.name}
              </p>
            </div>
          )}
        </div>

        {lead.notes && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Notes</p>
            <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              {lead.notes}
            </p>
          </div>
        )}

        <div className="flex justify-end">
          <button onClick={onClose} className="btn-secondary">Close</button>
        </div>
      </div>
    </Modal>
  );
};

export default LeadDetail;
