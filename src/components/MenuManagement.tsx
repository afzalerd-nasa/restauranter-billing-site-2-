import React, { useState } from 'react';
import { MenuItem, Category } from '../types';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Image, 
  Check, 
  Eye, 
  EyeOff, 
  DollarSign, 
  FileText, 
  X, 
  Layers, 
  Settings2 
} from 'lucide-react';

interface MenuManagementProps {
  menuItems: MenuItem[];
  categories: Category[];
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  onUpdateMenuItem: (id: string, updates: Partial<MenuItem>) => Promise<void>;
  onDeleteMenuItem: (id: string) => Promise<void>;
  onAddCategory: (category: Omit<Category, 'id'>) => Promise<void>;
}

export default function MenuManagement({ 
  menuItems, 
  categories, 
  onAddMenuItem, 
  onUpdateMenuItem, 
  onDeleteMenuItem,
  onAddCategory
}: MenuManagementProps) {
  
  // Modals status
  const [isNewCategoryOpen, setIsNewCategoryOpen] = useState(false);
  const [isNewItemOpen, setIsNewItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form entries
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // New Item states
  const [itemName, setItemName] = useState('');
  const [itemCategoryId, setItemCategoryId] = useState('');
  const [itemPrice, setItemPrice] = useState<number>(0);
  const [itemDescription, setItemDescription] = useState('');
  const [itemImage, setItemImage] = useState('');
  const [itemVariants, setItemVariants] = useState<string>(''); // comma separated
  
  // Submit new category
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName) return;
    try {
      await onAddCategory({ category_name: newCategoryName });
      setNewCategoryName('');
      setIsNewCategoryOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  // Submit new item
  const handleCreateMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName || !itemCategoryId || itemPrice <= 0) return;
    
    // Fallback Unsplash image based on category if empty
    const finalImage = itemImage || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=200';

    const variantsList = itemVariants
      ? itemVariants.split(',').map(v => v.trim()).filter(v => v !== '')
      : [];

    try {
      await onAddMenuItem({
        category_id: itemCategoryId,
        item_name: itemName,
        description: itemDescription,
        price: Number(itemPrice),
        image: finalImage,
        is_available: true,
        variants: variantsList,
        addons: []
      });

      // Reset
      setItemName('');
      setItemCategoryId('');
      setItemPrice(0);
      setItemDescription('');
      setItemImage('');
      setItemVariants('');
      setIsNewItemOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      await onUpdateMenuItem(item.id, { is_available: !item.is_available });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (confirm("Are you sure you want to remove this dish permanently from Hiba Cloud Menu?")) {
      try {
        await onDeleteMenuItem(id);
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="space-y-6" id="menu-office-hub">
      {/* Menu Header with Action Triggers */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Active Menu Back-Office</h2>
          <p className="text-slate-500 text-xs mt-0.5">Define master catalog, pricing, categories, and images</p>
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsNewCategoryOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Layers className="h-4 w-4" /> Add Category
          </button>
          
          <button
            onClick={() => setIsNewItemOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Food/Beverage
          </button>
        </div>
      </div>

      {/* Grid of existing items by categories */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Categories reference list */}
        <div className="md:col-span-3 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Food Divisions</h3>
          
          <div className="divide-y divide-slate-50">
            {categories.map(cat => {
              const count = menuItems.filter(itm => itm.category_id === cat.id).length;
              return (
                <div key={cat.id} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{cat.category_name}</span>
                  <span className="font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded font-bold">
                    {count} dishes
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic menu list table */}
        <div className="md:col-span-9 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          
          <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-indigo-500" /> Catalog Management ledger
            </h3>
            <span className="text-[10px] text-slate-400 font-bold">{menuItems.length} active menu records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-4 px-6">Dish Preview</th>
                  <th className="py-4 px-6">Division</th>
                  <th className="py-4 px-6">Base Cost</th>
                  <th className="py-4 px-6">Availability</th>
                  <th className="py-4 px-6 text-right">Delete/Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {menuItems.map(item => {
                  const catName = categories.find(c => c.id === item.category_id)?.category_name || 'Bistro Special';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-6 flex items-center gap-3">
                        <img 
                          src={item.image} 
                          alt={item.item_name}
                          referrerPolicy="no-referrer"
                          className="h-10 w-16 object-cover rounded-lg border border-slate-100 shadow-xs" 
                        />
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{item.item_name}</p>
                          <p className="text-slate-400 text-[10px] line-clamp-1 max-w-[200px]">{item.description}</p>
                        </div>
                      </td>
                      <td className="py-3 px-6 font-semibold text-slate-500">{catName}</td>
                      <td className="py-3 px-6 font-mono font-bold text-slate-700">₹{item.price}</td>
                      <td className="py-3 px-6">
                        <button
                          onClick={() => handleToggleAvailability(item)}
                          className={`px-2.5 py-1 rounded-full font-bold text-[10px] flex items-center gap-1 transition-all cursor-pointer ${
                            item.is_available 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                              : 'bg-rose-50 text-rose-700 border border-rose-100'
                          }`}
                        >
                          {item.is_available ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {item.is_available ? 'Serving' : 'Suspended'}
                        </button>
                      </td>
                      <td className="py-3 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* Categories modal */}
      {isNewCategoryOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Add Specialty Category</h3>
              <button onClick={() => setIsNewCategoryOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Traditional Tandoori"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl cursor-not-allowed:opacity-50"
              >
                Register Category
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Dishes creation modal */}
      {isNewItemOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Register New Menu dish</h3>
              <button onClick={() => setIsNewItemOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMenuItem} className="space-y-4 text-xs font-semibold text-slate-600">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Dish / Drink Label</label>
                  <input
                    type="text"
                    placeholder="e.g. Masala Chai Pitcher"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label>Select Category Division</label>
                  <select
                    value={itemCategoryId}
                    onChange={(e) => setItemCategoryId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                    required
                  >
                    <option value="">Choose category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.category_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Retail Price (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 150"
                    value={itemPrice || ''}
                    onChange={(e) => setItemPrice(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label>Service Variants (comma split)</label>
                  <input
                    type="text"
                    placeholder="e.g. Regular, Half portion"
                    value={itemVariants}
                    onChange={(e) => setItemVariants(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label>Dish Description/Ingredients</label>
                <textarea
                  placeholder="e.g. Slow brewed robust spices..."
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none h-16 resize-none"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label>HD Image URL (Optional)</label>
                  <span className="text-[10px] text-slate-400 font-normal">Blank falls back to high-res food stock</span>
                </div>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/etc..."
                  value={itemImage}
                  onChange={(e) => setItemImage(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-sm"
              >
                Register Item in Menu
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
