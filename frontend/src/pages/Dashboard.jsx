import { useInvoices } from '../hooks/useInvoices';
import { useAnalytics } from '../hooks/useAnalytics';
import StatsCard from '../components/StatsCard';
import InvoiceTable from '../components/InvoiceTable';
import { 
  DollarSign, 
  FileText, 
  Clock, 
  CheckCircle,
  TrendingUp,
  BarChart3,
  PieChart
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const { invoices, loading: invoicesLoading, updateInvoice, deleteInvoice } = useInvoices();
  const { analytics, loading: analyticsLoading } = useAnalytics();

  const isLoading = invoicesLoading || analyticsLoading;

  const overview = analytics?.overview || {};
  const monthly = analytics?.monthly || [];
  const statuses = analytics?.statuses || [];

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Invoices"
          value={overview.total_invoices || 0}
          subtitle="All time"
          icon={FileText}
          color="blue"
        />
        <StatsCard
          title="Total Amount"
          value={`$${(overview.total_amount || 0).toFixed(2)}`}
          subtitle="All invoices"
          icon={DollarSign}
          color="green"
        />
        <StatsCard
          title="Pending"
          value={`$${(overview.pending_amount || 0).toFixed(2)}`}
          subtitle="Awaiting payment"
          icon={Clock}
          color="amber"
        />
        <StatsCard
          title="Paid"
          value={`$${(overview.paid_amount || 0).toFixed(2)}`}
          subtitle="Completed"
          icon={CheckCircle}
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Spending Chart */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary-600" />
            <h3 className="text-lg font-semibold text-gray-900">Monthly Spending</h3>
          </div>
          <div className="h-64">
            {monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="month" tick={{fontSize: 12}} />
                  <YAxis tick={{fontSize: 12}} tickFormatter={(v) => `$${v}`} />
                  <Tooltip 
                    formatter={(value) => [`$${parseFloat(value).toFixed(2)}`, 'Total']}
                    contentStyle={{borderRadius: '8px', border: '1px solid #e5e7eb'}}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#3b82f6" 
                    fillOpacity={1} 
                    fill="url(#colorTotal)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <p>No data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-5 h-5 text-primary-600" />
            <h3 className="text-lg font-semibold text-gray-900">Status Distribution</h3>
          </div>
          <div className="h-64">
            {statuses.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={statuses}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="total"
                    nameKey="status"
                    label={({status, count}) => `${status}: ${count}`}
                  >
                    {statuses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`$${parseFloat(value).toFixed(2)}`, 'Amount']}
                    contentStyle={{borderRadius: '8px', border: '1px solid #e5e7eb'}}
                  />
                </RePieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <p>No data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Invoices */}
      <InvoiceTable 
        invoices={invoices.slice(0, 10)} 
        onUpdate={updateInvoice}
        onDelete={deleteInvoice}
      />
    </div>
  );
}
