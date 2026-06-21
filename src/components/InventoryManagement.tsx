import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { 
  Plus, 
  Trash2, 
  AlertTriangle, 
  Layers, 
  RefreshCw, 
  FileCheck, 
  Truck, 
  TrendingDown, 
  BadgeHelp,
  Sparkles,
  ShoppingBag,
  CheckCircle2
} from 'lucide-react';

interface InventoryManagementProps {
  inventory: InventoryItem[];
  onUpdateStock: (itemId: string, newQuantity: number) => Promise<void>;
  onAddInventoryItem: (item: Omit<InventoryItem, 'id'>) => Promise<void>;
}

export default function InventoryManagement({ 
  inventory, 
  onUpdateStock, 
  onAddInventoryItem 
}: InventoryManagementProps) {
  
  // Modals status
  const [isNewItemOpen, setIsNewItemOpen] = useState(false);
  const [isPurchaseOrderOpen, setIsPurchaseOrderOpen] = useState(false);

  // Form states
  const [itemName, setItemName] = useState('');
  const [stockQty, setStockQty] = useState<number>(0);
  const [unit, setUnit] = useState('kg');
  const [supplier, setSupplier] = useState('');
  const [minAlert, setMinAlert] = useState<number>(5);

  // Purchase Order states
  const [poItem, setPoItem] = useState('');
  const [poQty, setPoQty] = useState<number>(10);
  const [poSupplier, setPoSupplier] = useState('');

  const submitNewItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName || !supplier) return;
    try {
      await onAddInventoryItem({
        item_name: itemName,
        stock_quantity: Number(stockQty),
        unit,
        supplier,
        min_stock_alert: Number(minAlert)
      });
      setItemName('');
      setStockQty(0);
      setSupplier('');
      setIsNewItemOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const submitPurchaseOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poItem || !poSupplier) return;
    try {
      const matched = inventory.find(i => i.id === poItem);
      if (matched) {
        await onUpdateStock(matched.id, matched.stock_quantity + Number(poQty));
        alert(`Purchase Order successfully settled & restocked: ${poQty} ${matched.unit} of ${matched.item_name} added to stockroom!`);
      }
      setPoItem('');
      setPoQty(10);
      setPoSupplier('');
      setIsPurchaseOrderOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdjustQuantity = async (id: string, current: number, delta: number) => {
    try {
      await onUpdateStock(id, Math.max(0, current + delta));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6" id="inventory-stockroom-hub">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Ingredient Stockroom & Logistics</h2>
          <p className="text-slate-500 text-xs mt-0.5">Track raw ingredients levels, suppliers and reorder tickets</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsPurchaseOrderOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 border border-sky-200 cursor-pointer"
          >
            <Truck className="h-4 w-4" /> Issue Reorder PO
          </button>
          
          <button
            onClick={() => setIsNewItemOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add raw material
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-50">
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1">
              <AlertTriangle className="h-4 w-4 text-amber-500" /> Stockroom Outages Alerts
            </h3>
            <span className="text-[10px] bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-full">
              Critical limits
            </span>
          </div>

          <div className="space-y-3">
            {inventory.filter(i => i.stock_quantity <= i.min_stock_alert).length === 0 ? (
              <div className="text-center py-12 text-emerald-600 bg-emerald-50/20 rounded-2xl border border-emerald-100 space-y-2">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
                <p className="font-bold text-xs">All raw ingredients levels safe!</p>
              </div>
            ) : (
              inventory.filter(i => i.stock_quantity <= i.min_stock_alert).map(i => (
                <div key={i.id} className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl space-y-1">
                  <div className="flex justify-between text-xs font-bold text-rose-800">
                    <span>{i.item_name}</span>
                    <span className="font-mono">{i.stock_quantity} {i.unit}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span>Supplier: {i.supplier}</span>
                    <span className="text-rose-600">Min. Alert: {i.min_stock_alert} {i.unit}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Master stock grid */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 text-sm">Ingredient Ledger Directory</h3>
            <span className="text-[10px] bg-slate-100 text-slate-500 rounded px-1.5 py-0.5 font-bold font-sans">
              {inventory.length} distinct ingredients tracked
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-4 px-6">Ingredient</th>
                  <th className="py-4 px-6">Available level</th>
                  <th className="py-4 px-6">Supplier Source</th>
                  <th className="py-4 px-6 text-right">Adjustment buttons</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventory.map(item => {
                  const isLow = item.stock_quantity <= item.min_stock_alert;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-6">
                        <p className="font-bold text-slate-800 text-sm">{item.item_name}</p>
                        <span className="text-[10px] text-slate-400 font-mono">Unit basis: {item.unit}</span>
                      </td>
                      <td className="py-3 px-6">
                        <span className={`font-mono font-black text-sm px-2.5 py-1 rounded-full ${
                          isLow ? 'bg-rose-50 text-rose-700' : 'bg-slate-50 text-slate-700'
                        }`}>
                          {item.stock_quantity}
                        </span>
                      </td>
                      <td className="py-3 px-6 font-semibold text-slate-500">{item.supplier}</td>
                      <td className="py-3 px-6 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          <button
                            onClick={() => handleAdjustQuantity(item.id, item.stock_quantity, -5)}
                            className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            -5
                          </button>
                          <button
                            onClick={() => handleAdjustQuantity(item.id, item.stock_quantity, 5)}
                            className="p-1 px-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* New ingredient modal */}
      {isNewItemOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Register raw stock item</h3>
              <button onClick={() => setIsNewItemOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="h-4 w-4 rotate-45" />
              </button>
            </div>

            <form onSubmit={submitNewItem} className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="space-y-1">
                <label>Ingredient Name</label>
                <input
                  type="text"
                  placeholder="e.g. Amul Salted Butter"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Initial stock qty</label>
                  <input
                    type="number"
                    value={stockQty || ''}
                    onChange={(e) => setStockQty(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label>Unit Basis</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  >
                    <option value="kg">kg (weight)</option>
                    <option value="liters">liters (liquid)</option>
                    <option value="units">units (count)</option>
                    <option value="packs">packs (containers)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Supplier Merchant</label>
                  <input
                    type="text"
                    placeholder="e.g. Pure Dairy Farms"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label>Min stock alert</label>
                  <input
                    type="number"
                    value={minAlert || ''}
                    onChange={(e) => setMinAlert(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-sm"
              >
                Register Stock Ingredient
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reorder PO modal */}
      {isPurchaseOrderOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Issue Reorder Purchase Order</h3>
              <button onClick={() => setIsPurchaseOrderOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="h-4 w-4 rotate-45" />
              </button>
            </div>

            <form onSubmit={submitPurchaseOrder} className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="space-y-1">
                <label>Select Low Item</label>
                <select
                  value={poItem}
                  onChange={(e) => {
                    setPoItem(e.target.value);
                    const matched = inventory.find(i => i.id === e.target.value);
                    if (matched) setPoSupplier(matched.supplier);
                  }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                >
                  <option value="">Choose item...</option>
                  {inventory.map(i => (
                    <option key={i.id} value={i.id}>{i.item_name} (Current: {i.stock_quantity} {i.unit})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label>Target Delivery Qty</label>
                <input
                  type="number"
                  min="1"
                  value={poQty || ''}
                  onChange={(e) => setPoQty(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label>Active Supplier</label>
                <input
                  type="text"
                  value={poSupplier}
                  onChange={(e) => setPoSupplier(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none bg-slate-100"
                  readOnly
                  placeholder="Selected item's supplier"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl transition-all shadow-sm shadow-sky-600/15"
              >
                Dispatch Purchase Restock PO
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
