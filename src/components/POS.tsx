import { useState, useMemo } from 'react';
import { 
  Plus, 
  Minus, 
  Trash2, 
  Percent, 
  Receipt, 
  Layers, 
  Shuffle, 
  Pause, 
  Play,
  User, 
  MapPin, 
  Smartphone, 
  FileText, 
  Printer, 
  Mail, 
  Share2, 
  CreditCard, 
  ShoppingBag, 
  Utensils, 
  CheckCircle2, 
  X,
  Search,
  BookOpen
} from 'lucide-react';
import { MenuItem, Order, OrderItem, Customer, Table, PaymentMethod, OrderType, OrderStatus } from '../types';

interface POSProps {
  menuItems: MenuItem[];
  categories: { id: string; category_name: string }[];
  customers: Customer[];
  tables: Table[];
  onAddOrder: (order: Order) => Promise<void>;
  onUpdateTableStatus: (tableId: string, status: 'Available' | 'Occupied' | 'Reserved' | 'Cleaning') => Promise<void>;
}

export default function POS({ 
  menuItems, 
  categories, 
  customers, 
  tables, 
  onAddOrder,
  onUpdateTableStatus 
}: POSProps) {
  // Navigation / Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Custom POS Cart State
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('Dine-In');
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // Pricing/Charges
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const GST_RATE = 0.05; // 5% GST
  const SERVICE_CHARGE_RATE = 0.05; // 5% Service Charge for Dine-In only

  // Hold / Saved Carts for multi-tasking
  const [heldCarts, setHeldCarts] = useState<{ id: string; cart: OrderItem[]; type: OrderType; table: Table | null; customer: Customer | null; time: string }[]>([]);

  // Split system State
  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);
  const [splitCount, setSplitCount] = useState<number>(2);

  // Billing checkout state
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [checkoutStatus, setCheckoutStatus] = useState<'Pending' | 'Paid'>('Paid');

  // Active receipt display
  const [activeReceiptOrder, setActiveReceiptOrder] = useState<Order | null>(null);

  // Filter menu items
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchQuery = item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCategory = selectedCategory === 'all' || item.category_id === selectedCategory;
      return matchQuery && matchCategory && item.is_available;
    });
  }, [menuItems, searchQuery, selectedCategory]);

  // Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    return (cartSubtotal * discountPercent) / 100;
  }, [cartSubtotal, discountPercent]);

  const taxableAmount = Math.max(0, cartSubtotal - discountAmount);
  
  const taxAmount = useMemo(() => {
    return taxableAmount * GST_RATE;
  }, [taxableAmount]);

  const serviceCharge = useMemo(() => {
    return orderType === 'Dine-In' ? taxableAmount * SERVICE_CHARGE_RATE : 0;
  }, [orderType, taxableAmount]);

  const orderTotal = useMemo(() => {
    return taxableAmount + taxAmount + serviceCharge;
  }, [taxableAmount, taxAmount, serviceCharge]);

  // Cart operations
  const addToCart = (item: MenuItem, variant?: string) => {
    const existing = cart.find(i => i.id === item.id && i.variant === variant);
    if (existing) {
      setCart(cart.map(i => i.id === item.id && i.variant === variant ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, {
        id: item.id,
        item_name: item.item_name,
        price: item.price,
        quantity: 1,
        variant
      }]);
    }
  };

  const updateQuantity = (id: string, delta: number, variant?: string) => {
    const updated = cart.map(item => {
      if (item.id === id && item.variant === variant) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    });
    setCart(updated);
  };

  const removeFromCart = (id: string, variant?: string) => {
    setCart(cart.filter(item => !(item.id === id && item.variant === variant)));
  };

  // Hold current ticket/cart state
  const holdCurrentOrder = () => {
    if (cart.length === 0) return;
    const newHold = {
      id: `hold-${Date.now()}`,
      cart,
      type: orderType,
      table: selectedTable,
      customer: selectedCustomer,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    setHeldCarts([...heldCarts, newHold]);
    setCart([]);
    setSelectedTable(null);
    setSelectedCustomer(null);
    setDiscountPercent(0);
  };

  const loadHeldOrder = (heldId: string) => {
    const matched = heldCarts.find(h => h.id === heldId);
    if (matched) {
      setCart(matched.cart);
      setOrderType(matched.type);
      setSelectedTable(matched.table);
      setSelectedCustomer(matched.customer);
      setHeldCarts(heldCarts.filter(h => h.id !== heldId));
    }
  };

  // Checkout Processing
  const processCheckout = async () => {
    if (cart.length === 0) return;
    
    // Create actual Order document matching our Schema
    const orderObj: Order = {
      id: `order-${Math.floor(100000 + Math.random() * 900000)}`,
      customer_id: selectedCustomer?.id || 'walk-in',
      customer_name: selectedCustomer?.name || 'Walk-In Customer',
      table_id: selectedTable?.id || '',
      table_number: selectedTable?.table_number || '',
      order_type: orderType,
      items: cart,
      subtotal: cartSubtotal,
      discount_amount: discountAmount,
      tax_amount: taxAmount,
      service_charge: serviceCharge,
      total_amount: orderTotal,
      status: 'Completed', // Set straight to Completed for cash register POS checks
      payment_method: paymentMethod,
      payment_status: checkoutStatus,
      waiter_name: 'Cashier Terminal',
      created_at: new Date().toISOString()
    };

    try {
      // Trigger Order callback to parent which writes to deep cloud Firestore and handles inventory stock updates
      await onAddOrder(orderObj);

      // Occupied/Clean management for Table status
      if (selectedTable) {
        await onUpdateTableStatus(selectedTable.id, 'Cleaning');
      }

      // Open receipt interface
      setActiveReceiptOrder(orderObj);
      
      // Reset checkout details
      setCart([]);
      setSelectedTable(null);
      setSelectedCustomer(null);
      setDiscountPercent(0);
      setIsCheckoutModalOpen(false);
    } catch (err) {
      console.error(err);
      alert('Failed to authorize billing transaction. Cloud is offline.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full items-start" id="pos-billing-hub-view">
      
      {/* LEFT PANEL: Menu Catalog and Selector (8 Cols on Desktop) */}
      <div className="lg:col-span-7 xl:col-span-8 flex flex-col space-y-4">
        
        {/* Catalog Control Header */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-stretch md:items-center gap-3">
          
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search dishes, drinks, appetizers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex gap-2">
            {(['Dine-In', 'Takeaway', 'Delivery'] as OrderType[]).map(type => (
              <button
                key={type}
                onClick={() => {
                  setOrderType(type);
                  if (type !== 'Dine-In') setSelectedTable(null);
                }}
                className={`px-4 py-3 font-medium text-xs rounded-xl flex items-center gap-1.5 border transition-all cursor-pointer ${
                  orderType === type 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {type === 'Dine-In' && <Utensils className="h-3.5 w-3.5" />}
                {type === 'Takeaway' && <ShoppingBag className="h-3.5 w-3.5" />}
                {type === 'Delivery' && <MapPin className="h-3.5 w-3.5" />}
                {type}
              </button>
            ))}
          </div>

        </div>

        {/* Categories Fast Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 border rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              selectedCategory === 'all'
                ? 'bg-slate-800 border-slate-800 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Items
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 border rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === cat.id
                  ? 'bg-slate-800 border-slate-800 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat.category_name}
            </button>
          ))}
        </div>

        {/* Saved Hold Carts alerts */}
        {heldCarts.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-wrap gap-2 items-center">
            <span className="text-xs text-amber-800 font-bold flex items-center gap-1">
              <Pause className="h-3.5 w-3.5" /> Held Checks ({heldCarts.length}):
            </span>
            {heldCarts.map(hc => (
              <button
                key={hc.id}
                onClick={() => loadHeldOrder(hc.id)}
                className="bg-white border border-amber-300 text-amber-700 hover:bg-amber-100 px-2.5 py-1 text-xs rounded-lg font-bold flex items-center gap-1 transition-all"
              >
                <Play className="h-2.5 w-2.5 fill-amber-700" />
                {hc.type} {hc.table ? `• ${hc.table.table_number}` : ''} ({hc.time})
              </button>
            ))}
          </div>
        )}

        {/* Menu Grid */}
        {filteredMenuItems.length === 0 ? (
          <div className="bg-white py-16 text-center text-slate-400 rounded-2xl border border-dashed border-slate-200">
            <BookOpen className="mx-auto h-12 w-12 text-slate-300 mb-2" />
            <p className="font-semibold text-slate-600">No available menu item matches</p>
            <p className="text-xs text-slate-400">Add or edit foods in the Menu Administrator</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4" id="pos-menu-grid">
            {filteredMenuItems.map(item => (
              <div 
                key={item.id} 
                onClick={() => addToCart(item)}
                className="bg-white rounded-2xl p-3 border border-slate-100 hover:border-indigo-500 hover:scale-[1.02] shadow-sm flex flex-col justify-between cursor-pointer transition-all select-none group"
              >
                <div className="space-y-2">
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-50 relative">
                    <img 
                      src={item.image} 
                      alt={item.item_name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" 
                    />
                    <span className="absolute bottom-2 right-2 bg-slate-900/85 text-white font-mono font-bold text-xs px-2 py-0.5 rounded-lg">
                      ₹{item.price}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-800 text-sm tracking-tight line-clamp-1">{item.item_name}</h3>
                    <p className="text-slate-400 text-xs line-clamp-2 mt-0.5">{item.description}</p>
                  </div>
                </div>

                {item.variants && item.variants.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {item.variants.map((v, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(item, v);
                        }}
                        className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[10px] font-bold px-2 py-0.5 rounded"
                      >
                        + {v}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button className="w-full mt-2.5 py-1.5 bg-slate-50 group-hover:bg-indigo-600 group-hover:text-white border border-slate-100 group-hover:border-indigo-600 rounded-xl text-slate-600 text-xs font-bold transition-all flex items-center justify-center gap-1">
                    <Plus className="h-3 w-3" /> Add Item
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

      </div>

      {/* RIGHT PANEL: Current Order Ledger/Ticket (4 Cols on Desktop) */}
      <div className="lg:col-span-5 xl:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between h-[640px] sticky top-6">
        
        <div className="space-y-4 overflow-y-auto flex-1 pb-4">
          
          {/* Header detail */}
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-800">New Bill Ticket</h2>
              <span className="text-xs text-indigo-600 font-semibold uppercase">{orderType} Mode</span>
            </div>
            <button 
              onClick={() => setCart([])}
              disabled={cart.length === 0}
              className="text-slate-400 hover:text-rose-500 font-medium text-xs flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          </div>

          {/* Table / Customer quick config selectors */}
          <div className="grid grid-cols-2 gap-2">
            {/* Table Selection for Dine-In */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Dine-In Table</label>
              {orderType === 'Dine-In' ? (
                <select
                  value={selectedTable?.id || ''}
                  onChange={(e) => {
                    const matched = tables.find(t => t.id === e.target.value);
                    setSelectedTable(matched || null);
                  }}
                  className="w-full text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 outline-none"
                >
                  <option value="">Select Table</option>
                  {tables.map(t => (
                    <option key={t.id} value={t.id}>{t.table_number} ({t.status})</option>
                  ))}
                </select>
              ) : (
                <div className="p-2 bg-slate-100 text-slate-400 text-xs rounded-lg font-medium text-center">
                  Not applicable
                </div>
              )}
            </div>

            {/* Target Loyalty Customer selection */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400">Loyalty Customer</label>
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => {
                  const matched = customers.find(c => c.id === e.target.value);
                  setSelectedCustomer(matched || null);
                }}
                className="w-full text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 outline-none"
              >
                <option value="">Guest Walk-In</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.loyalty_points} pts)</option>
                ))}
              </select>
            </div>
          </div>

          {/* Cart Content */}
          {cart.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-xs space-y-1 bg-slate-50/50 rounded-2xl border border-dashed border-slate-100">
              <Receipt className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-500">Receipt ticket is currently empty</p>
              <p>Select foods on left to bill</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {cart.map((item, index) => (
                <div key={`${item.id}-${item.variant || index}`} className="flex items-center justify-between py-1 border-b border-slate-50">
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-700">
                      {item.item_name} {item.variant ? <span className="text-[10px] text-indigo-600">({item.variant})</span> : ''}
                    </p>
                    <p className="text-[11px] text-slate-400">₹{item.price} each</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
                      <button 
                        onClick={() => updateQuantity(item.id, -1, item.variant)}
                        className="p-1 text-slate-500 hover:text-slate-800"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2 text-xs font-mono font-bold text-slate-700">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1, item.variant)}
                        className="p-1 text-slate-500 hover:text-slate-800"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => removeFromCart(item.id, item.variant)}
                      className="p-1 text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Pricing Summary Block & Buttons */}
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
          
          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Checkout Subtotal</span>
              <span className="font-mono">₹{cartSubtotal.toLocaleString()}</span>
            </div>

            {/* Discount Setter */}
            <div className="flex justify-between items-center text-slate-500">
              <span className="flex items-center gap-1">
                <Percent className="h-3 w-3" /> Discount Discount (%)
              </span>
              <select
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 font-mono text-[11px]"
              >
                <option value="0">0% Off</option>
                <option value="5">5% Off</option>
                <option value="10">10% Off</option>
                <option value="15">15% Off</option>
                <option value="20">20% Off</option>
              </select>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Loyalty Offer Applied</span>
                <span className="font-mono">-₹{discountAmount.toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>GST / Municipal Tax (5%)</span>
              <span className="font-mono">₹{taxAmount.toFixed(0)}</span>
            </div>

            {orderType === 'Dine-In' && (
              <div className="flex justify-between">
                <span>Dine-In Service Charge (5%)</span>
                <span className="font-mono">₹{serviceCharge.toFixed(0)}</span>
              </div>
            )}

            <div className="flex justify-between text-base font-bold text-slate-800 pt-1.5 border-t border-dashed border-slate-100">
              <span>Grand Total</span>
              <span className="font-mono text-indigo-600">₹{orderTotal.toFixed(0)}</span>
            </div>
          </div>

          {/* Quick billing support */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={holdCurrentOrder}
              disabled={cart.length === 0}
              className="py-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold text-[11px] rounded-xl flex items-center justify-center gap-1 transition-all disabled:opacity-50"
            >
              <Pause className="h-3 w-3" /> Hold Check
            </button>
            <button
              onClick={() => setIsSplitModalOpen(true)}
              disabled={cart.length === 0}
              className="py-2.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-[11px] rounded-xl flex items-center justify-center gap-1 transition-all disabled:opacity-50"
            >
              <Shuffle className="h-3 w-3" /> Split Bill
            </button>
            <button
              onClick={() => setIsCheckoutModalOpen(true)}
              disabled={cart.length === 0}
              className="py-2.5 bg-emerald-500 text-white hover:bg-emerald-600 font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm shadow-emerald-500/15 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" /> Checkout
            </button>
          </div>

        </div>

        {/* Check receipt display */}
        {activeReceiptOrder && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
              
              <button 
                onClick={() => setActiveReceiptOrder(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 bg-slate-50 rounded-full"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Receipt Visual Mock */}
              <div className="border border-slate-200 p-4 bg-amber-50/20 rounded-2xl space-y-3 font-mono text-xs text-slate-800" id="receipt-print-area">
                <div className="text-center space-y-1 pb-2 border-b border-dashed border-slate-300">
                  <h3 className="font-bold text-sm tracking-widest text-slate-900">HIBA CLOUD TECH</h3>
                  <p className="text-[10px] text-slate-500">Fine Dining POS & Smart Bistro Service</p>
                  <p className="text-[10px] text-slate-500">Ph: +91 98765 09876 | Mumbai, IN</p>
                </div>

                <div className="space-y-1 text-[10px] text-slate-600 py-1 border-b border-slate-200">
                  <p>Order: <span className="font-bold">{activeReceiptOrder.id}</span></p>
                  <p>Type: {activeReceiptOrder.order_type} {activeReceiptOrder.table_number ? `| ${activeReceiptOrder.table_number}` : ''}</p>
                  <p>Cust: {activeReceiptOrder.customer_name}</p>
                  <p>Date: {new Date(activeReceiptOrder.created_at).toLocaleString()}</p>
                </div>

                {/* Items */}
                <div className="space-y-1.5 py-2 border-b border-dashed border-slate-300">
                  {activeReceiptOrder.items.map((itm, i) => (
                    <div key={i} className="flex justify-between">
                      <span>{itm.quantity}x {itm.item_name}</span>
                      <span>₹{(itm.price * itm.quantity).toFixed(0)}</span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-1 text-right text-[11px] pb-2 text-slate-700">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{activeReceiptOrder.subtotal.toFixed(0)}</span>
                  </div>
                  {activeReceiptOrder.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount (Offer):</span>
                      <span>-₹{activeReceiptOrder.discount_amount.toFixed(0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>GST (5%):</span>
                    <span>₹{activeReceiptOrder.tax_amount.toFixed(0)}</span>
                  </div>
                  {activeReceiptOrder.service_charge > 0 && (
                    <div className="flex justify-between">
                      <span>Service Chg:</span>
                      <span>₹{activeReceiptOrder.service_charge.toFixed(0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-200 text-slate-900">
                    <span>GRAND TOTAL:</span>
                    <span>₹{activeReceiptOrder.total_amount.toFixed(0)}</span>
                  </div>
                </div>

                <div className="text-center pt-2 text-[9px] text-slate-500 border-t border-dashed border-slate-300">
                  <p>Paid via {activeReceiptOrder.payment_method} ({activeReceiptOrder.payment_status})</p>
                  <p className="mt-1 font-sans text-[10px] text-indigo-800 font-medium">Thank you! Visit again.</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => window.print()}
                  className="py-2.5 bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-slate-900 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" /> Print Receipt
                </button>
                <button
                  onClick={() => alert(`Receipt successfully simulated to Customer WhatsApp (+91 ${selectedCustomer?.phone || '9876543210'}):\nLink: https://hiba.cloud/receipt/${activeReceiptOrder.id}`)}
                  className="py-2.5 bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-emerald-600 cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" /> WhatsApp Receipt
                </button>
                <button
                  onClick={() => alert(`Receipt PDF sent to: ${selectedCustomer?.email || 'walkin@hiba.cloud'}`)}
                  className="py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold rounded-xl flex items-center justify-center gap-1.5 col-span-2 cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" /> Email Receipt
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Split bills Modal */}
        {isSplitModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-sm">Split Grand Bill</h3>
                <button onClick={() => setIsSplitModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Divide Check amongst:</label>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setSplitCount(Math.max(2, splitCount - 1))}
                      className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="font-mono text-base font-bold px-4">{splitCount} Guests</span>
                    <button 
                      onClick={() => setSplitCount(splitCount + 1)}
                      className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 text-center space-y-1.5">
                  <p className="text-xs text-indigo-800 font-semibold uppercase">Individual share is</p>
                  <h4 className="text-2xl font-black font-mono text-indigo-900">₹{(orderTotal / splitCount).toFixed(0)}</h4>
                  <p className="text-[10px] text-slate-400">Calculated on grand list total of ₹{orderTotal.toFixed(0)}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setIsSplitModalOpen(false)}
                    className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer"
                  >
                    Close Slider
                  </button>
                  <button
                    onClick={() => {
                      setIsSplitModalOpen(false);
                      setIsCheckoutModalOpen(true);
                    }}
                    className="flex-1 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-xl cursor-pointer"
                  >
                    Proceed to pay share
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Checkout Modal */}
        {isCheckoutModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-sm">Collect Bill Payment</h3>
                <button onClick={() => setIsCheckoutModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1 text-center py-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Grand Bill Total</span>
                  <h4 className="text-3xl font-black font-mono text-slate-800">₹{orderTotal.toFixed(0)}</h4>
                </div>

                {/* Payment Channel select */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Method</label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(['Cash', 'Card', 'UPI', 'Wallet'] as PaymentMethod[]).map(method => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`py-3 border rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === method 
                            ? 'border-emerald-500 bg-emerald-50/50 text-emerald-700' 
                            : 'border-slate-100 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Paid or Pending status */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">Account Register Status</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCheckoutStatus('Paid')}
                      className={`flex-1 py-2 text-xs font-bold border rounded-xl transition-all ${
                        checkoutStatus === 'Paid'
                          ? 'border-emerald-500 text-emerald-700 bg-emerald-50'
                          : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Instant Settlement (Paid)
                    </button>
                    <button
                      onClick={() => setCheckoutStatus('Pending')}
                      className={`flex-1 py-2 text-xs font-bold border rounded-xl transition-all ${
                        checkoutStatus === 'Pending'
                          ? 'border-amber-500 text-amber-700 bg-amber-50'
                          : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Pay Later (Pending)
                    </button>
                  </div>
                </div>

                <button
                  onClick={processCheckout}
                  className="w-full py-3 bg-emerald-500 text-white hover:bg-emerald-600 font-bold text-xs rounded-xl transition-all shadow-sm shadow-emerald-500/15 cursor-pointer"
                >
                  Pay & Settle ₹{orderTotal.toFixed(0)}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
