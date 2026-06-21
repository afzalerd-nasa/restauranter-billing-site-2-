import { useState, useMemo } from 'react';
import { MenuItem, Category, Order, OrderItem } from '../types';
import { 
  ShoppingBag, 
  Plus, 
  Minus, 
  MapPin, 
  CheckCircle, 
  Clock, 
  Compass, 
  Truck, 
  ChevronRight, 
  DollarSign, 
  Smartphone,
  Sparkles,
  UtensilsCrossed 
} from 'lucide-react';

interface OnlinePortalProps {
  menuItems: MenuItem[];
  categories: Category[];
  onAddOrder: (order: Order) => Promise<void>;
  orders: Order[];
}

export default function OnlinePortal({ menuItems, categories, onAddOrder, orders }: OnlinePortalProps) {
  
  // States
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlineCart, setOnlineCart] = useState<OrderItem[]>([]);
  const [tableNumber, setTableNumber] = useState('E-Table 3');
  const [customerName, setCustomerName] = useState('Ankit Vyas');
  const [activePortalOrderId, setActivePortalOrderId] = useState<string | null>(null);

  // Filter Catalog
  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchCategory = selectedCategory === 'all' || item.category_id === selectedCategory;
      return matchCategory && item.is_available;
    });
  }, [menuItems, selectedCategory]);

  // Online Cart calculations
  const cartSubtotal = onlineCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const CGST = cartSubtotal * 0.025; // 2.5%
  const SGST = cartSubtotal * 0.025; // 2.5%
  const grandTotal = cartSubtotal + CGST + SGST;

  const addToCart = (item: MenuItem) => {
    const existing = onlineCart.find(i => i.id === item.id);
    if (existing) {
      setOnlineCart(onlineCart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setOnlineCart([...onlineCart, {
        id: item.id,
        item_name: item.item_name,
        price: item.price,
        quantity: 1
      }]);
    }
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setOnlineCart(onlineCart.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const handleRemove = (id: string) => {
    setOnlineCart(onlineCart.filter(item => item.id !== id));
  };

  // Submit consumers order to Firestore POS
  const submitOnlineOrder = async () => {
    if (onlineCart.length === 0) return;
    const trackingId = `order-${Math.floor(100000 + Math.random() * 900000)}`;

    const newOrder: Order = {
      id: trackingId,
      customer_id: 'online-consumer',
      customer_name: customerName || 'E-Customer',
      table_number: tableNumber,
      order_type: 'Dine-In', // Online can represent contactless self dine-in
      items: onlineCart,
      subtotal: cartSubtotal,
      discount_amount: 0,
      tax_amount: CGST + SGST,
      service_charge: 0,
      total_amount: grandTotal,
      status: 'New',
      payment_method: 'UPI',
      payment_status: 'Paid', // Simulated instantaneous digital UPI transaction settlement!
      waiter_name: 'Self QR Web ordering',
      created_at: new Date().toISOString()
    };

    try {
      await onAddOrder(newOrder);
      setActivePortalOrderId(trackingId);
      setOnlineCart([]);
      alert(`Contactless Order successfully placed & paid via UPI! Tracking ID: ${trackingId}. Kitchen is cooking now.`);
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch active order for Live Tracking
  const trackingOrderObj = orders.find(o => o.id === activePortalOrderId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full items-start" id="customer-ordering-hub">
      
      {/* Catalog items Browse layout (8 Rows) */}
      <div className="lg:col-span-8 space-y-4">
        
        {/* Contactless Banner */}
        <div className="bg-amber-500 text-white rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between align-middle h-40">
          <div className="z-10 space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-amber-100 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 fill-amber-100 animate-spin" /> Contactless Dining Ordering
            </span>
            <h1 className="text-xl font-black md:text-2xl">Hiba Smart QR Billing Portal</h1>
            <p className="text-amber-100 text-xs font-medium max-w-sm">Scan Table QR to place instant orders straight onto the kitchen tandoor, fully settled with secure UPI.</p>
          </div>
          <div className="absolute right-0 bottom-0 opacity-15 translate-x-10 translate-y-10 scale-150">
            <Smartphone className="h-36 w-36" />
          </div>
        </div>

        {/* Portal Categories selectors */}
        <div className="flex gap-2.5 overflow-x-auto pb-1.5 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4.5 py-1.5 text-xs font-bold border rounded-full transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-amber-500 border-amber-500 text-white shadow-sm'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            Full Menu
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4.5 py-1.5 text-xs font-bold border rounded-full transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-amber-500 border-amber-500 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {cat.category_name}
            </button>
          ))}
        </div>

        {/* Consumer Card Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4" id="online-dishes-grid">
          {filteredItems.map(item => (
            <div 
              key={item.id}
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="aspect-video w-full relative">
                <img 
                  src={item.image} 
                  alt={item.item_name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover" 
                />
                <span className="absolute bottom-2 left-2 bg-amber-500 text-white text-[11px] font-black px-2 py-0.5 rounded-lg font-mono">
                  ₹{item.price}
                </span>
              </div>

              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs line-clamp-1">{item.item_name}</h4>
                  <p className="text-slate-400 text-[10px] line-clamp-2 mt-0.5">{item.description}</p>
                </div>

                <button
                  onClick={() => addToCart(item)}
                  className="w-full py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-100 hover:border-amber-200 text-amber-800 text-[11px] font-extrabold rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Insert order
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* RIGHT PANEL: Live Track / Cart checkout (4 Rows) */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Live track order status tracker */}
        {trackingOrderObj ? (
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-50 pb-2.5">
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="h-4.5 w-4.5 text-amber-500 animate-spin" /> Live Order Tracking
              </h3>
              <button 
                onClick={() => setActivePortalOrderId(null)}
                className="text-[10px] text-slate-400 font-bold hover:text-slate-600"
              >
                Clear Map
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-2xl flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-slate-500">Order ID Check</p>
                  <p className="font-mono text-slate-800 font-black">{trackingOrderObj.id}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-500">Table Desk</p>
                  <p className="font-mono text-amber-600 font-black">{trackingOrderObj.table_number}</p>
                </div>
              </div>

              {/* Status workflow line */}
              <div className="relative pl-6 space-y-5">
                <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-100" />
                
                {/* Stage 1: New */}
                <div className="flex gap-3 text-xs items-center relative">
                  <div className={`h-5 w-5 rounded-full absolute -left-5 bg-white border-2 flex items-center justify-center ${
                    ['New', 'Preparing', 'Ready', 'Served', 'Completed'].includes(trackingOrderObj.status)
                      ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200'
                  }`}>
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Order Received & Settled</h4>
                    <p className="text-[10px] text-slate-400">Paid securely via UPI</p>
                  </div>
                </div>

                {/* Stage 2: Preparing */}
                <div className="flex gap-3 text-xs items-center relative">
                  <div className={`h-5 w-5 rounded-full absolute -left-5 bg-white border-2 flex items-center justify-center ${
                    ['Preparing', 'Ready', 'Served', 'Completed'].includes(trackingOrderObj.status)
                      ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200'
                  }`}>
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Under Preparation</h4>
                    <p className="text-[10px] text-slate-400">Chef is cooking ingredients</p>
                  </div>
                </div>

                {/* Stage 3: Ready */}
                <div className="flex gap-3 text-xs items-center relative">
                  <div className={`h-5 w-5 rounded-full absolute -left-5 bg-white border-2 flex items-center justify-center ${
                    ['Ready', 'Served', 'Completed'].includes(trackingOrderObj.status)
                      ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200'
                  }`}>
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Service Ready</h4>
                    <p className="text-[10px] text-slate-400">Dish hot at counter</p>
                  </div>
                </div>

                {/* Stage 4: Served / Completed */}
                <div className="flex gap-3 text-xs items-center relative">
                  <div className={`h-5 w-5 rounded-full absolute -left-5 bg-white border-2 flex items-center justify-center ${
                    ['Served', 'Completed'].includes(trackingOrderObj.status)
                      ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200'
                  }`}>
                    <CheckCircle className="h-3 w-3" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Delivered & Closed</h4>
                    <p className="text-[10px] text-slate-400">Served onto table</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-dashed border-slate-200 p-6 rounded-3xl text-center text-slate-400 text-xs">
            Submit an online order below to unlock live real-time cooking status tracking!
          </div>
        )}

        {/* Consumer Cart Ticket */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-2.5">
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Contactless Basket</h3>
            <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-black font-sans">{onlineCart.length} items</span>
          </div>

          {onlineCart.length === 0 ? (
            <div className="py-8 text-center text-slate-300 text-xs">
              Basket is blank. Select foods on left!
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                {onlineCart.map(itm => (
                  <div key={itm.id} className="flex justify-between items-center text-xs">
                    <div className="flex-1">
                      <p className="font-bold text-slate-700">{itm.item_name}</p>
                      <p className="text-[10px] text-slate-400">₹{itm.price} each</p>
                    </div>

                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 p-0.5 rounded">
                      <button onClick={() => handleUpdateQty(itm.id, -1)} className="p-0.5 text-slate-400 hover:text-slate-700"><Minus className="h-3 w-3" /></button>
                      <span className="px-1 text-xs font-mono font-bold text-slate-700">{itm.quantity}</span>
                      <button onClick={() => handleUpdateQty(itm.id, 1)} className="p-0.5 text-slate-400 hover:text-slate-700"><Plus className="h-3 w-3" /></button>
                    </div>

                    <button onClick={() => handleRemove(itm.id)} className="text-rose-500 hover:text-rose-700 ml-2">
                      <Minus className="h-3 w-3 rotate-45 stroke-[2.5]" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Desk identification details */}
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase text-slate-400">Table Code ID</label>
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase text-slate-400">Anonym Contact</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg outline-none"
                    required
                  />
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1 text-xs text-slate-500 py-2 border-t border-dashed border-slate-100">
                <div className="flex justify-between">
                  <span>Basket subtotal:</span>
                  <span className="font-mono">₹{cartSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Taxes (5% total):</span>
                  <span className="font-mono">₹{(CGST + SGST).toFixed(0)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-slate-800 pt-1.5 border-t border-slate-100">
                  <span>Pay amount:</span>
                  <span className="font-mono text-amber-600">₹{grandTotal.toFixed(0)}</span>
                </div>
              </div>

              <button
                onClick={submitOnlineOrder}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-2xl transition-all shadow-sm shadow-amber-500/10 cursor-pointer"
              >
                Pay via UPI App ₹{grandTotal.toFixed(0)}
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
