import { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Grid, 
  AlertTriangle, 
  Users, 
  DollarSign, 
  Award, 
  BadgeCheck, 
  RefreshCw, 
  FileText 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  Cell 
} from 'recharts';
import { Order, Table, InventoryItem, Customer, Employee } from '../types';

interface DashboardProps {
  orders: Order[];
  tables: Table[];
  inventory: InventoryItem[];
  customers: Customer[];
  employees: Employee[];
  onRefresh: () => void;
  isSyncing: boolean;
}

export default function Dashboard({ 
  orders, 
  tables, 
  inventory, 
  customers, 
  employees, 
  onRefresh, 
  isSyncing 
}: DashboardProps) {
  // Today's Sales Calculation
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.created_at.startsWith(today));
    
    const todaySales = todayOrders
      .filter(o => o.payment_status === 'Paid' && o.status === 'Completed')
      .reduce((sum, o) => sum + o.total_amount, 0);

    const totalRevenue = orders
      .filter(o => o.payment_status === 'Paid')
      .reduce((sum, o) => sum + o.total_amount, 0);

    const activeTablesCount = tables.filter(t => t.status === 'Occupied').length;

    // Low stock count
    const lowStockItems = inventory.filter(i => i.stock_quantity <= i.min_stock_alert);

    // Group sales by day of week for the chart
    const dailySalesData = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const matchOrders = orders.filter(o => o.created_at.startsWith(dateStr) && o.payment_status === 'Paid');
      const sales = matchOrders.reduce((sum, o) => sum + o.total_amount, 0);
      return {
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        Sales: sales,
        Orders: matchOrders.length,
      };
    }).reverse();

    // Group items sold for analysis
    const itemSalesGrid: { [name: string]: number } = {};
    orders.forEach(o => {
      if (o.status === 'Completed') {
        o.items.forEach(itm => {
          itemSalesGrid[itm.item_name] = (itemSalesGrid[itm.item_name] || 0) + itm.quantity;
        });
      }
    });

    const topSellingItems = Object.entries(itemSalesGrid)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      todaySales,
      todayOrdersCount: todayOrders.length,
      activeTablesCount,
      totalOrdersCount: orders.length,
      totalRevenue,
      lowStockCount: lowStockItems.length,
      lowStockItems,
      dailySalesData,
      topSellingItems,
    };
  }, [orders, tables, inventory]);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6" id="dashboard-tab-panel">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Active Analytics Console</h1>
          <p className="text-slate-500 text-sm mt-1">Live overview of Hiba Cloud POS Operations</p>
        </div>
        <button
          onClick={onRefresh}
          disabled={isSyncing}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium rounded-xl transition-all border border-indigo-100 cursor-pointer text-sm font-sans"
        >
          <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing...' : 'Sync Cloud Data'}
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-containers-grid">
        {/* Today's Sales */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-slate-400 text-xs font-medium tracking-wide uppercase">Today's Sales</p>
            <h3 className="text-2xl font-bold text-slate-800">₹{stats.todaySales.toLocaleString()}</h3>
            <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
              +12.4% vs yesterday
            </span>
          </div>
          <div className="p-3.5 bg-emerald-50 rounded-2xl text-emerald-600">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Active Tables */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-slate-400 text-xs font-medium tracking-wide uppercase">Active Tables</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.activeTablesCount} / {tables.length}</h3>
            <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-full inline-block">
              {tables.filter(t => t.status === 'Available').length} tables vacant
            </span>
          </div>
          <div className="p-3.5 bg-indigo-50 rounded-2xl text-indigo-600">
            <Grid className="h-6 w-6" />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-slate-400 text-xs font-medium tracking-wide uppercase">Today's Orders</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.todayOrdersCount}</h3>
            <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full inline-block">
              Avg ₹{(stats.todaySales / (stats.todayOrdersCount || 1)).toFixed(0)} check size
            </span>
          </div>
          <div className="p-3.5 bg-amber-50 rounded-2xl text-amber-600">
            <ShoppingBag className="h-6 w-6" />
          </div>
        </div>

        {/* Low Stock Ingredient alerts */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between transition-all hover:scale-[1.02]">
          <div className="space-y-1">
            <p className="text-slate-400 text-xs font-medium tracking-wide uppercase">Inventory Alerts</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.lowStockCount}</h3>
            <span className="text-xs text-rose-600 font-medium bg-rose-50 px-2 py-0.5 rounded-full inline-block">
              {stats.lowStockCount > 0 ? 'Reorder immediately' : 'Stock level optimal'}
            </span>
          </div>
          <div className="p-3.5 bg-rose-50 rounded-2xl text-rose-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Area Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">Revenue Stream Analysis</h2>
              <p className="text-slate-400 text-xs">Past 7 days performance metrics</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-600 block"></span>
                Sales (₹)
              </span>
            </div>
          </div>
          
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.dailySalesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }} 
                  labelClassName="font-semibold text-slate-800 text-xs"
                />
                <Area type="monotone" dataKey="Sales" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top items Sold */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">Top Dishes Demanded</h2>
            <p className="text-slate-400 text-xs mb-4">Highest volume items sold in completed checks</p>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            {stats.topSellingItems.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm space-y-1">
                <ShoppingBag className="mx-auto h-8 w-8 text-slate-300" />
                <p>No sales data registered yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.topSellingItems.map((item, idx) => {
                  const maxQty = stats.topSellingItems[0].qty;
                  const percent = maxQty > 0 ? (item.qty / maxQty) * 100 : 0;
                  return (
                    <div key={item.name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-700">{idx + 1}. {item.name}</span>
                        <span className="text-slate-500 font-mono">{item.qty} portions</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
            <span>Total distinct items</span>
            <span className="font-semibold text-slate-800">{stats.topSellingItems.length} categories</span>
          </div>
        </div>
      </div>

      {/* Sub-panels row: Low Stock alerts, and Employee performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ingredient alerts breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-500 animate-pulse" />
              Low Stock Stockroom Ledger
            </h2>
            <span className="text-xs text-rose-600 bg-rose-50 px-2 py-1 rounded-full font-medium">
              Alert trigger active
            </span>
          </div>
          
          {stats.lowStockItems.length === 0 ? (
            <div className="text-center py-8 text-emerald-600 bg-emerald-50/50 rounded-2xl border border-dashed border-emerald-100">
              <BadgeCheck className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
              <p className="font-medium text-sm">All raw ingredients are fully restocked!</p>
            </div>
          ) : (
            <div className="max-h-[220px] overflow-y-auto divide-y divide-slate-100 pr-2">
              {stats.lowStockItems.map(item => (
                <div key={item.id} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-700">{item.item_name}</h4>
                    <span className="text-xs text-slate-400">Supplier: {item.supplier}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-bold text-rose-600">
                      {item.stock_quantity} {item.unit}
                    </p>
                    <span className="text-xs text-slate-400">Min. req: {item.min_stock_alert} {item.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Staff rosters & Analytics */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-500" />
              Active Roster Productivity
            </h2>
            <span className="text-xs text-slate-400">Staff records</span>
          </div>

          <div className="divide-y divide-slate-100">
            {employees.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                No active employee records found
              </div>
            ) : (
              employees.map(emp => {
                // Approximate orders handled or constant contribution
                const attendanceCount = Object.keys(emp.attendance || {}).length;
                return (
                  <div key={emp.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 bg-indigo-50 text-indigo-700 font-bold rounded-xl flex items-center justify-center text-sm">
                        {emp.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700">{emp.name}</h4>
                        <span className="text-xs text-slate-400">{emp.role} • Rota Level active</span>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-semibold text-slate-600">Base ₹{emp.salary.toLocaleString()}</p>
                      <span className="text-slate-400 font-mono">Present {attendanceCount} shifts</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
