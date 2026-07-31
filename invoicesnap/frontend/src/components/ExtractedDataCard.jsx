import { Building2, Calendar, DollarSign, Hash, MapPin, Percent } from 'lucide-react';

export default function ExtractedDataCard({ invoice }) {
  if (!invoice) return null;

  const fields = [
    { label: 'Vendor Name', value: invoice.vendor_name, icon: Building2 },
    { label: 'Vendor Address', value: invoice.vendor_address, icon: MapPin },
    { label: 'Invoice Number', value: invoice.invoice_number, icon: Hash },
    { label: 'Invoice Date', value: invoice.invoice_date, icon: Calendar },
    { label: 'Due Date', value: invoice.due_date, icon: Calendar },
    { label: 'Total Amount', value: invoice.total_amount !== null ? `$${parseFloat(invoice.total_amount).toFixed(2)}` : null, icon: DollarSign },
    { label: 'Tax Amount', value: invoice.tax_amount !== null ? `$${parseFloat(invoice.tax_amount).toFixed(2)}` : null, icon: Percent },
    { label: 'Currency', value: invoice.currency, icon: DollarSign },
  ];

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Extracted Data</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field) => {
          const Icon = field.icon;
          return (
            <div key={field.label} className="flex items-start gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Icon className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{field.label}</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5">
                  {field.value || <span className="text-gray-400 italic">Not detected</span>}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
