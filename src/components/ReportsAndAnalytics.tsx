import { useMemo, useState } from 'react';
import { Order, Table, InventoryItem, Customer, Employee } from '../types';
import { 
  FileCheck, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle, 
  Activity, 
  Database, 
  Share2, 
  Download, 
  CheckCircle2, 
  RefreshCcw, 
  FileText, 
  PieChart 
} from 'lucide-react';

interface ReportsAndAnalyticsProps {
  orders: Order[];
  tables: Table[];
  inventory: InventoryItem[];
  customers: Customer[];
  employees: Employee[];
  onRecoverData: () => Promise<void>;
  isSyncing: boolean;
}

export default function ReportsAndAnalytics({ 
  orders, 
  tables, 
  inventory, 
  customers, 
  employees, 
  onRecoverData,
  isSyncing 
}: ReportsAndAnalyticsProps) {
  
  const [activeReportSubTab, setActiveReportSubTab] = useState<'sales' | 'finance' | 'inventory'>('sales');

  // Sales totals calculations
  const summary = useMemo(() => {
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'Completed');
    const grossSales = completedOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const totalGST = completedOrders.reduce((sum, o) => sum + o.tax_amount, 0);

    // Expenses: Salary liability + Estimated ingredients cost basis (35% of sales)
    const activeSalaries = employees.reduce((sum, e) => sum + e.salary, 0);
    const estimatedCogs = grossSales * 0.35;
    const estimatedExpenses = activeSalaries + estimatedCogs;
    
    const profitOrLoss = grossSales - estimatedExpenses;

    return {
      totalOrders,
      completedOrdersCount: completedOrders.length,
      grossSales,
      totalGST,
      activeSalaries,
      estimatedCogs,
      estimatedExpenses,
      profitOrLoss
    };
  }, [orders, employees]);

  // Export helper functions (CSV, Excel)
  const exportCSV = (type: string) => {
    let headers: string[] = [];
    let rows: any[][] = [];

    if (type === 'sales') {
      headers = ['ID', 'Type', 'Customer', 'Items Count', 'Subtotal', 'Tax', 'Total', 'Payment', 'Date'];
      rows = orders.map(o => [
        o.id, 
        o.order_type, 
        o.customer_name || 'Guest', 
        o.items.reduce((sum, itm) => sum + itm.quantity, 0),
        o.subtotal, 
        o.tax_amount, 
        o.total_amount, 
        o.payment_method || 'Unpaid', 
        o.created_at
      ]);
    } else if (type === 'inventory') {
      headers = ['ID', 'Item', 'In-stock level', 'Unit', 'Supplier Source', 'Crit Limit'];
      rows = inventory.map(i => [i.id, i.item_name, i.stock_quantity, i.unit, i.supplier, i.min_stock_alert]);
    } else {
      headers = ['Staff Name', 'Duty Role', 'Base Wage (₹)', 'Logged Shifts Count'];
      rows = employees.map(e => [e.name, e.role, e.salary, Object.keys(e.attendance || {}).length]);
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `hiba_cloud_${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTriggerBackupReset = async () => {
    if (confirm("Would you like to initiate standard Cloud data recovery system? This will verify cloud connections and populate master tables with default data if empty.")) {
      try {
        await onRecoverData();
        alert("Hiba Cloud: Recovery completed successfully! Connection state verified and data populated.");
      } catch (err) {
        alert("Failed to initialize database recovery stream.");
      }
    }
  };

  return (
    <div className="space-y-6" id="reports-and-analytics-view">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Financial Reports & Auditing</h2>
          <p className="text-slate-500 text-xs mt-0.5">Permanent cloud data backup, auditing tax ledgers & usage</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto text-xs">
          <button
            onClick={handleTriggerBackupReset}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-indigo-550 bg-indigo-50 hover:bg-indigo-100 text-indigo-750 font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all border border-indigo-200"
          >
            <Database className="h-4 w-4" /> Cloud Disaster Recovery
          </button>
          
          <button
            onClick={() => exportCSV(activeReportSubTab)}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-slate-950/15"
          >
            <Download className="h-4 w-4" /> Export CSV Ledger
          </button>
        </div>
      </div>

      {/* Reports navigation */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto">
        {(['sales', 'finance', 'inventory'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveReportSubTab(tab)}
            className={`pb-3 px-4 text-xs font-black capitalize transition-all cursor-pointer border-b-2 ${
              activeReportSubTab === tab 
                ? 'border-indigo-500 text-indigo-600 font-bold' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab} audits
          </button>
        ))}
      </div>

      {activeReportSubTab === 'sales' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick stats columns */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-3.5">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider block">Checkout volume summary</h3>
              
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Gross Sales (Settled)</span>
                  <span className="font-mono font-extrabold text-slate-800">₹{summary.grossSales.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Gross Orders Count</span>
                  <span className="font-mono font-bold text-slate-700">{summary.totalOrders} total checks</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Average ticket value</span>
                  <span className="font-mono font-bold text-slate-700">₹{(summary.grossSales / (summary.completedOrdersCount || 1)).toFixed(0)}</span>
                </div>
              </div>
            </div>

            <div className="bg-emerald-950 text-white p-5 rounded-2xl shadow-sm border border-emerald-900 space-y-3">
              <h3 className="font-extrabold text-emerald-400 text-xs uppercase tracking-wider block">Database security policy</h3>
              <p className="text-[11px] text-emerald-250 leading-relaxed">All restaurant records are stored securely in decentralized Firestore instances with automated replication and dynamic query filters. Storage utilizes SSL and direct path protections.</p>
            </div>
          </div>

          {/* Table display */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-700 text-sm">Completed checks registry ledger</h3>
              <span className="text-[10px] bg-slate-100 rounded px-1.5 py-0.5 font-bold font-sans">
                {orders.length} orders
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-4 px-6">Ticket ID</th>
                    <th className="py-4 px-6">Source/Desk</th>
                    <th className="py-4 px-6">Total Cost</th>
                    <th className="py-4 px-6">Status Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map(o => (
                    <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-6 font-bold text-slate-800">{o.id}</td>
                      <td className="py-3 px-6 space-y-0.5">
                        <p className="font-semibold text-slate-600">{o.customer_name || 'Walk-In Guest'}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">{o.order_type} {o.table_number ? `• ${o.table_number}` : ''}</p>
                      </td>
                      <td className="py-3 px-6 font-mono font-bold text-slate-700">₹{o.total_amount.toFixed(0)}</td>
                      <td className="py-3 px-6">
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] tracking-wide uppercase ${
                          o.payment_status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {o.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeReportSubTab === 'finance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Stats side block */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-3.5">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider block">Income Statement Metrics</h3>
              
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Gross Sales Income</span>
                  <span className="font-mono font-extrabold text-slate-800">₹{summary.grossSales.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center text-slate-500">
                  <span>Est. Cost of Goods (COGS 35%)</span>
                  <span className="font-mono">-₹{summary.estimatedCogs.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center text-slate-500">
                  <span>Rota Payroll Wages liability</span>
                  <span className="font-mono">-₹{summary.activeSalaries.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center font-extrabold text-slate-800 pt-1.5 border-t border-dashed border-slate-200">
                  <span>Net Profit/Loss Statement</span>
                  <span className={`font-mono ${summary.profitOrLoss >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    ₹{summary.profitOrLoss.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-indigo-950 text-white p-5 rounded-2xl shadow-sm border border-indigo-900 space-y-3.5">
              <h3 className="font-extrabold text-indigo-400 text-xs uppercase tracking-wider block">Collected GST Audits</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-indigo-200">
                  <span>Gross CGST collected (2.5%)</span>
                  <span className="font-mono font-bold">₹{(summary.totalGST / 2).toFixed(1)}</span>
                </div>
                <div className="flex justify-between text-indigo-200">
                  <span>Gross SGST collected (2.5%)</span>
                  <span className="font-mono font-bold">₹{(summary.totalGST / 2).toFixed(1)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Expense ledgers */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden font-sans text-xs">
            <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-700 text-sm">Disbursed wage roster ledger</h3>
              <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded font-sans uppercase">
                Staff Wages details
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-4 px-6"> Roster Employee</th>
                    <th className="py-4 px-6">Duty Role</th>
                    <th className="py-4 px-6 text-right">Disbursed Month Wage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-6 font-bold text-slate-800">{e.name}</td>
                      <td className="py-3.5 px-6 font-semibold text-slate-500">{e.role}</td>
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-700 text-right">₹{e.salary.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeReportSubTab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-3.5">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider block">Raw materials check</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Tracked Raw Ingredients</span>
                  <span className="font-mono font-bold text-slate-800">{inventory.length} ingredients</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Critical Stock alert items</span>
                  <span className="font-mono font-bold text-rose-500">
                    {inventory.filter(i => i.stock_quantity <= i.min_stock_alert).length} items
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-700 text-sm">Stockroom ingredient alerts</h3>
              <span className="text-[10px] bg-slate-100 font-bold px-1.5 py-0.5 rounded font-sans">
                Purchases reference
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-4 px-6">Raw Stock Item</th>
                    <th className="py-4 px-6">Available quantity</th>
                    <th className="py-4 px-6 text-right">Supplier Merchant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inventory.map(i => (
                    <tr key={i.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-6 font-bold text-slate-800">{i.item_name}</td>
                      <td className="py-3.5 px-6 font-mono font-semibold text-slate-600">{i.stock_quantity} {i.unit}</td>
                      <td className="py-3.5 px-6 font-semibold text-slate-500 text-right">{i.supplier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
