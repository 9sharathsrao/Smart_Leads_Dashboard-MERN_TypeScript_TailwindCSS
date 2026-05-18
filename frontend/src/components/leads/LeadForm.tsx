import React, { useState } from 'react';
import { LeadFormData, LeadStatus, LeadSource, User } from '../../types';
import { Input, Textarea, Select } from '../ui';
import { Spinner } from '../ui';

interface LeadFormProps {
  initialData?: Partial<LeadFormData>;
  users?: User[];
  onSubmit: (data: LeadFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  isAdmin?: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  source?: string;
}

const STATUS_OPTIONS: { value: LeadStatus | ''; label: string }[] = [
  { value: 'New', label: 'New' },
  { value: 'Contacted', label: 'Contacted' },
  { value: 'Qualified', label: 'Qualified' },
  { value: 'Lost', label: 'Lost' },
];

const SOURCE_OPTIONS: { value: LeadSource | ''; label: string }[] = [
  { value: '', label: 'Select source...' },
  { value: 'Website', label: 'Website' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'Referral', label: 'Referral' },
];

const LeadForm: React.FC<LeadFormProps> = ({
  initialData,
  users = [],
  onSubmit,
  onCancel,
  isLoading,
  isAdmin,
}) => {
  const [form, setForm] = useState<LeadFormData>({
    name: initialData?.name || '',
    email: initialData?.email || '',
    status: initialData?.status || 'New',
    source: initialData?.source || ('' as LeadSource),
    notes: initialData?.notes || '',
    assignedTo: initialData?.assignedTo || '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim() || form.name.length < 2)
      newErrors.name = 'Name must be at least 2 characters';
    if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email))
      newErrors.email = 'Valid email is required';
    if (!form.source) newErrors.source = 'Source is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Strip empty assignedTo so backend doesn't receive an empty string
    const payload: LeadFormData = {
      ...form,
      assignedTo: form.assignedTo || undefined,
    };

    await onSubmit(payload);
  };

  const handleChange =
    (field: keyof LeadFormData) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field as keyof FormErrors]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  // ✅ FIX: value is user.id (MongoDB ObjectId), label shows name + role
  const userOptions = [
    { value: '', label: 'Unassigned' },
    ...users.map((u) => ({ value: u.id, label: `${u.name} (${u.role})` })),
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Full Name *"
          value={form.name}
          onChange={handleChange('name')}
          placeholder="e.g. Rahul Sharma"
          error={errors.name}
          disabled={isLoading}
        />
        <Input
          label="Email Address *"
          type="email"
          value={form.email}
          onChange={handleChange('email')}
          placeholder="rahul@example.com"
          error={errors.email}
          disabled={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Status"
          value={form.status}
          onChange={handleChange('status')}
          options={STATUS_OPTIONS}
          disabled={isLoading}
        />
        <Select
          label="Source *"
          value={form.source}
          onChange={handleChange('source')}
          options={SOURCE_OPTIONS}
          error={errors.source}
          disabled={isLoading}
        />
      </div>

      {isAdmin && users.length > 0 && (
        <Select
          label="Assign To"
          value={form.assignedTo || ''}
          onChange={handleChange('assignedTo')}
          options={userOptions}
          disabled={isLoading}
        />
      )}

      <Textarea
        label="Notes"
        value={form.notes}
        onChange={handleChange('notes')}
        placeholder="Any additional information..."
        disabled={isLoading}
        maxLength={500}
      />

      <div className="flex gap-3 justify-end pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? (
            <Spinner size="sm" />
          ) : initialData ? (
            'Update Lead'
          ) : (
            'Create Lead'
          )}
        </button>
      </div>
    </form>
  );
};

export default LeadForm;