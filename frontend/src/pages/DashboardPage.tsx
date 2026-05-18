import React, { useState, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import { Lead, LeadFilters, LeadFormData, User } from '../types';
import { leadsApi } from '../api/leads';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { useLeads } from '../hooks/useLeads';
import { Modal, ConfirmDialog } from '../components/ui';
import Navbar from '../components/dashboard/Navbar';
import StatsCards from '../components/dashboard/StatsCards';
import LeadFiltersBar from '../components/leads/LeadFilters';
import LeadTable from '../components/leads/LeadTable';
import LeadForm from '../components/leads/LeadForm';
import LeadDetail from '../components/leads/LeadDetail';
import Pagination from '../components/leads/Pagination';
import toast from 'react-hot-toast';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [filters, setFilters] = useState<LeadFilters>({ page: 1, limit: 10, sortBy: 'latest' });
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [users, setUsers] = useState<User[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeFilters = { ...filters, search: debouncedSearch || undefined };
  const { leads, meta, isLoading, refetch } = useLeads(activeFilters);

  useEffect(() => {
    if (isAdmin) {
      authApi.getUsers().then((res) => {
        if (res.success && res.data) setUsers(res.data.users);
      });
    }
  }, [isAdmin]);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, page: 1 }));
  }, [debouncedSearch]);

  const handleFilterChange = (key: keyof LeadFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value || undefined, page: 1 }));
  };

  const handleResetFilters = () => {
    setFilters({ page: 1, limit: 10, sortBy: 'latest' });
    setSearchInput('');
  };

  const handleCreate = async (data: LeadFormData) => {
    setIsSubmitting(true);
    try {
      await leadsApi.createLead(data);
      toast.success('Lead created successfully!');
      setIsCreateOpen(false);
      refetch();
    } catch {
      toast.error('Failed to create lead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: LeadFormData) => {
    if (!editingLead) return;
    setIsSubmitting(true);
    try {
      await leadsApi.updateLead(editingLead._id, data);
      toast.success('Lead updated!');
      setEditingLead(null);
      refetch();
    } catch {
      toast.error('Failed to update lead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingLead) return;
    setIsDeleting(true);
    try {
      await leadsApi.deleteLead(deletingLead._id);
      toast.success('Lead deleted.');
      setDeletingLead(null);
      refetch();
    } catch {
      toast.error('Failed to delete lead.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const blob = await leadsApi.exportCSV({
        status: filters.status,
        source: filters.source,
        search: debouncedSearch || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch {
      toast.error('Failed to export CSV.');
    }
  };

  // ✅ FIX: properly convert Lead to LeadFormData for editing
  const getEditInitialData = (lead: Lead): Partial<LeadFormData> => ({
    name: lead.name,
    email: lead.email,
    status: lead.status,
    source: lead.source,
    notes: lead.notes,
    // assignedTo could be a User object or string — extract just the id
    assignedTo:
      lead.assignedTo && typeof lead.assignedTo === 'object'
        ? lead.assignedTo.id
        : lead.assignedTo ?? undefined,
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Leads Dashboard</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Manage and track your sales pipeline
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleExportCSV} className="btn-secondary">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button onClick={() => setIsCreateOpen(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Add Lead
            </button>
          </div>
        </div>

        {/* Stats */}
        <StatsCards />

        {/* Filters */}
        <LeadFiltersBar
          filters={filters}
          search={searchInput}
          onSearchChange={setSearchInput}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {/* Table */}
        <LeadTable
          leads={leads}
          isLoading={isLoading}
          isAdmin={isAdmin}
          onEdit={setEditingLead}
          onDelete={setDeletingLead}
          onView={setSelectedLead}
        />

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <Pagination
            meta={meta}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        )}
      </main>

      {/* Create Lead Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Lead" size="lg">
        <LeadForm
          users={users}
          isAdmin={isAdmin}
          onSubmit={handleCreate}
          onCancel={() => setIsCreateOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Edit Lead Modal */}
      <Modal isOpen={!!editingLead} onClose={() => setEditingLead(null)} title="Edit Lead" size="lg">
        {editingLead && (
          <LeadForm
            initialData={getEditInitialData(editingLead)}
            users={users}
            isAdmin={isAdmin}
            onSubmit={handleUpdate}
            onCancel={() => setEditingLead(null)}
            isLoading={isSubmitting}
          />
        )}
      </Modal>

      {/* View Lead Modal */}
      <LeadDetail lead={selectedLead} onClose={() => setSelectedLead(null)} />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deletingLead}
        onClose={() => setDeletingLead(null)}
        onConfirm={handleDelete}
        title="Delete Lead"
        description={`Are you sure you want to delete "${deletingLead?.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default DashboardPage;