import { Order, OrderStatus } from '../types';
import { 
  Play, 
  CheckCircle, 
  Clock, 
  ChefHat, 
  CheckCircle2, 
  UtensilsCrossed, 
  Flame, 
  TrendingUp, 
  BellRing,
  Award 
} from 'lucide-react';

interface KitchenManagementProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export default function KitchenManagement({ orders, onUpdateOrderStatus }: KitchenManagementProps) {
  
  // Only display non-completed/non-cancelled orders inside the kitchen display terminal
  const activeKotOrders = orders.filter(
    order => order.status !== 'Completed' && order.status !== 'Cancelled'
  ).sort((a,b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  const getStatusBadgeClass = (status: OrderStatus) => {
    switch (status) {
      case 'New': return 'bg-rose-100 text-rose-800 animate-pulse border-rose-200';
      case 'Preparing': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Ready': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Served': return 'bg-sky-100 text-sky-800 border-sky-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const handleStatusShift = async (orderId: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus = 'Completed';
    if (currentStatus === 'New') nextStatus = 'Preparing';
    else if (currentStatus === 'Preparing') nextStatus = 'Ready';
    else if (currentStatus === 'Ready') nextStatus = 'Served';
    else if (currentStatus === 'Served') nextStatus = 'Completed';

    try {
      await onUpdateOrderStatus(orderId, nextStatus);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6" id="kot-display-terminal">
      
      {/* KOT Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-6 rounded-2xl shadow-sm text-white">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-800 rounded-xl text-amber-500">
            <ChefHat className="h-6 w-6 animate-bounce" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">KOT Cooking Terminal</h2>
            <p className="text-slate-400 text-xs mt-0.5">Real-time Kitchen Order Tickets dispatcher</p>
          </div>
        </div>

        <div className="flex gap-4 text-xs">
          <div className="text-right">
            <p className="text-slate-400">Total Cooking Line</p>
            <h4 className="font-mono text-xl font-black text-amber-500">{activeKotOrders.length} tickets</h4>
          </div>
        </div>
      </div>

      {activeKotOrders.length === 0 ? (
        <div className="bg-white py-20 text-center rounded-2xl border border-dashed border-slate-200 space-y-3">
          <UtensilsCrossed className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="font-bold text-slate-700 text-sm">No Active Tickets</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">Whenever cashiers or waiters complete billing in the POS, tickets will populate here instantly!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" id="kot-grid-tickets">
          {activeKotOrders.map(order => {
            const timeElapsed = Math.floor(
              (Date.now() - new Date(order.created_at).getTime()) / 60000
            );

            return (
              <div 
                key={order.id}
                className={`bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm flex flex-col justify-between transition-all ${
                  order.status === 'New' ? 'ring-2 ring-rose-500/25 border-rose-200' : ''
                }`}
              >
                {/* Visual Ticket Stamp */}
                <div className="p-5 border-b border-slate-50 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">TICKET ID</span>
                      <h4 className="font-extrabold text-slate-800 text-base">{order.id}</h4>
                    </div>
                    
                    <span className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] border tracking-wider uppercase ${getStatusBadgeClass(order.status)}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-50 text-slate-600 font-semibold">
                    <span className="flex items-center gap-1">
                      <BellRing className="h-3.5 w-3.5 text-indigo-500" />
                      {order.order_type} {order.table_number ? `• ${order.table_number}` : ''}
                    </span>
                    
                    <span className="flex items-center gap-1 font-mono text-slate-400 font-bold">
                      <Clock className="h-3.5 w-3.5" />
                      {timeElapsed}m ago
                    </span>
                  </div>
                </div>

                {/* Ordered Dishes List */}
                <div className="p-5 flex-1 divide-y divide-slate-100 space-y-2 max-h-[220px] overflow-y-auto">
                  {order.items.map((itm, i) => (
                    <div key={i} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-black text-slate-800 text-sm">
                          {itm.quantity}x <span className="text-slate-900 font-extrabold">{itm.item_name}</span>
                        </p>
                        {itm.variant && (
                          <span className="text-[10px] text-sky-600 font-bold bg-sky-50 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                            Size: {itm.variant}
                          </span>
                        )}
                      </div>
                      
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-slate-400">Order Ready</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action dispatcher button */}
                <div className="p-5 bg-slate-50 border-t border-slate-100">
                  <button
                    onClick={() => handleStatusShift(order.id, order.status)}
                    className={`w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      order.status === 'New' 
                        ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-sm shadow-rose-500/10'
                        : order.status === 'Preparing'
                        ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-500/10'
                        : order.status === 'Ready'
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/10'
                        : 'bg-sky-500 hover:bg-sky-600 text-white shadow-sm shadow-sky-500/10'
                    }`}
                  >
                    {order.status === 'New' && (
                      <>
                        <Flame className="h-4 w-4 animate-spin" />
                        Start Preparation
                      </>
                    )}
                    {order.status === 'Preparing' && (
                      <>
                        <CheckCircle className="h-4 w-4 animate-pulse" />
                        Complete Cooking (Ready)
                      </>
                    )}
                    {order.status === 'Ready' && (
                      <>
                        <UtensilsCrossed className="h-4 w-4" />
                        Deliver to Table (Served)
                      </>
                    )}
                    {order.status === 'Served' && (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Check Completed
                      </>
                    )}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
