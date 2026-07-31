import { useInvoices } from '../hooks/useInvoices';
import InvoiceTable from '../components/InvoiceTable';
import { FileText, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

export default function InvoicesPage() {
  const { invoices, loading, error, fetchInvoices, updateInvoice, deleteInvoice } = useInvoices();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const handleSearch = () => {
    fetchInvoices({ vendor: searchTerm, status: statusFilter });
  };

  const handleStatusChange = (status) => {
    setStatusFilter(status);
    fetchInvoices({ vendor: searchTerm, status: status || undefined });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">All Invoices</h2>
          <p className="text-sm text-gray-500">Manage and track all your invoices</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <FileText className="w-4 h-4" />
          <span>{invoices.length} invoices</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by vendor name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="input-field pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="input-field w-40"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="card py-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-500">Loading invoices...</p>
        </div>
      ) : error ? (
        <div className="card py-12 text-center text-red-600">
          <p>Error loading invoices: {error}</p>
        </div>
      ) : (
        <InvoiceTable 
          invoices={invoices}
          onUpdate={updateInvoice}
          onDelete={deleteInvoice}
        />
      )}
    </div>
  );
}
