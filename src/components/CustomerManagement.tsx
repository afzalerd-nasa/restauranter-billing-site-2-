import React, { useState } from 'react';
import { Customer } from '../types';
import { 
  Users, 
  Plus, 
  Search, 
  Trash2, 
  Compass, 
  Award, 
  CreditCard,
  Mail, 
  PhoneCall, 
  UserPlus2,
  Sparkles 
} from 'lucide-react';

interface CustomerManagementProps {
  customers: Customer[];
  onAddCustomer: (customer: Omit<Customer, 'id'>) => Promise<void>;
  onAddPoints: (id: string, points: number) => Promise<void>;
}

export default function CustomerManagement({ 
  customers, 
  onAddCustomer, 
  onAddPoints 
}: CustomerManagementProps) {
  
  // States
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form entries
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [initialPoints, setInitialPoints] = useState<number>(50);

  // Filter
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTier = (points: number) => {
    if (points >= 300) return { name: 'Gold Card', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    if (points >= 150) return { name: 'Silver Card', color: 'bg-slate-100 text-slate-800 border-slate-200' };
    return { name: 'Bronze Card', color: 'bg-orange-50 text-orange-800 border-orange-100' };
  };

  const submitCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    try {
      await onAddCustomer({
        name,
        phone,
        email: email || 'walkin@hiba.cloud',
        address: address || 'No address archived',
        loyalty_points: Number(initialPoints)
      });
      setName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setIsModalOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const triggerBonusPoints = async (id: string) => {
    try {
      await onAddPoints(id, 50);
      alert('50 Promotional Loyalty Points added to customer profile!');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6" id="customers-rewards-hub">
      
      {/* Title header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Loyalty Network & Directories</h2>
          <p className="text-slate-500 text-xs mt-0.5">Control customer contact archives, reward triggers, tiers</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-slate-950/15"
        >
          <UserPlus2 className="h-4 w-4" /> Register Customer
        </button>
      </div>

      {/* Directory & cards wrapper */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Tier analytics cards */}
        <div className="md:col-span-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1">
            <Award className="h-4 w-4 text-amber-500 animate-pulse" /> Rewards Tier metrics
          </h3>

          <div className="space-y-3 font-sans">
            <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200">
              <div className="flex justify-between items-center text-xs font-bold text-amber-800">
                <span>Gold Rewards Class (300+ pts)</span>
                <span className="font-mono">{customers.filter(c => c.loyalty_points >= 300).length} guests</span>
              </div>
              <p className="text-[10px] text-amber-700 mt-1">Gives access to elite priority reservation priority and 15% discount matches</p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                <span>Silver Rewards Class (150+ pts)</span>
                <span className="font-mono">{customers.filter(c => c.loyalty_points >= 150 && c.loyalty_points < 300).length} guests</span>
              </div>
              <p className="text-[10px] text-slate-600 mt-1">Qualifies checks for 10% cash discounts during checkout</p>
            </div>

            <div className="p-3.5 bg-orange-50/50 rounded-xl border border-orange-100">
              <div className="flex justify-between items-center text-xs font-bold text-orange-850">
                <span>Bronze Rewards Class (0+ pts)</span>
                <span className="font-mono">{customers.filter(c => c.loyalty_points < 150).length} guests</span>
              </div>
              <p className="text-[10px] text-orange-700 mt-1">Standard registration tier. Receives promotional coupon flyers</p>
            </div>
          </div>
        </div>

        {/* Contacts database */}
        <div className="md:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden space-y-4">
          
          <div className="p-5 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-slate-50/50">
            <h3 className="font-bold text-slate-700 text-sm">Loyalty Database Directory</h3>
            
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search phone, name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 w-full bg-white border border-slate-200 text-slate-700 rounded-lg text-xs outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-4 px-6">Customer Guest</th>
                  <th className="py-4 px-6 font-sans">Level/Tier</th>
                  <th className="py-4 px-6">Available Points</th>
                  <th className="py-4 px-6 text-right font-sans">Bonus Promo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No customer registers found
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map(cust => {
                    const tier = getTier(cust.loyalty_points);
                    return (
                      <tr key={cust.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-6 space-y-0.5">
                          <p className="font-bold text-slate-800 text-sm">{cust.name}</p>
                          <div className="flex gap-2 text-[10px] text-slate-400 font-semibold">
                            <span className="flex items-center gap-0.5"><PhoneCall className="h-3 w-3" /> {cust.phone}</span>
                            <span className="flex items-center gap-0.5"><Mail className="h-3 w-3" /> {cust.email}</span>
                          </div>
                        </td>
                        <td className="py-3 px-6">
                          <span className={`px-2 py-0.5 border text-[10px] rounded-full font-bold ${tier.color}`}>
                            {tier.name}
                          </span>
                        </td>
                        <td className="py-3 px-6 font-mono text-slate-600 font-bold">
                          {cust.loyalty_points} Points
                        </td>
                        <td className="py-3 px-6 text-right">
                          <button
                            onClick={() => triggerBonusPoints(cust.id)}
                            className="text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 p-1 px-2 rounded-lg transition-all cursor-pointer inline-block"
                          >
                            +50 pts bonus
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>

      {/* Creation modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Register Cloud Customer Profile</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="h-4 w-4 rotate-45" />
              </button>
            </div>

            <form onSubmit={submitCustomer} className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="space-y-1">
                <label>Customer Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Khanna"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label>Mobile Number (No country prefix)</label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label>Email ID (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. rahul@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label>Loyalty Points (Initial)</label>
                <input
                  type="number"
                  value={initialPoints || ''}
                  onChange={(e) => setInitialPoints(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label>House/Shipping address (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. B-402, Sea Breeze, Mumbai"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-sm"
              >
                Register to cloud
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
