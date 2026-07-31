import { useState } from 'react';
import { Eye, CheckCircle, Clock, AlertCircle, Trash2, FileText, Download } from 'lucide-react';

const statusConfig = {
  pending: { icon: Clock, color: 'text-amber-600 bg-amber-50', label: 'Pending' },
  paid: { icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50', label: 'Paid' },
  overdue: { icon: AlertCircle, color: 'text-red-600 bg-red-50', label: 'Overdue' },
};

export default function InvoiceTable({ invoices, onUpdate, onDelete, onView }) {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' 
    ? invoices 
    : invoices.filter(inv => inv.status === filter);

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Invoices</h3>
        <div className="flex gap-2">
          {['all', 'pending', 'paid', 'overdue'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                filter === status 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Invoice #</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Vendor</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Date</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Due Date</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Amount</th>
              <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">Status</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  No invoices found
                </td>
              </tr>
            ) : (
              filtered.map((invoice) => {
                const StatusIcon = statusConfig[invoice.status]?.icon || Clock;
                const statusStyle = statusConfig[invoice.status]?.color || 'text-gray-600 bg-gray-50';

                return (
                  <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">
                          {invoice.invoice_number || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">{invoice.vendor_name || 'Unknown'}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{invoice.invoice_date || '—'}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{invoice.due_date || '—'}</td>
                    <td className="py-3 px-4 text-right text-sm font-medium text-gray-900">
                      {invoice.total_amount !== null 
                        ? `$${parseFloat(invoice.total_amount).toFixed(2)}` 
                        : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          {statusConfig[invoice.status]?.label || invoice.status}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => onView?.(invoice)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={`/api/invoices/${invoice.id}/file`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        {invoice.status === 'pending' && (
                          <button
                            onClick={() => onUpdate(invoice.id, { status: 'paid' })}
                            className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Mark as Paid"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onDelete(invoice.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
