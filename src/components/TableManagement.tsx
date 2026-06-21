import React, { useState } from 'react';
import { Table, TableStatus, Customer } from '../types';
import { 
  Users, 
  MapPin, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Sparkles, 
  Plus, 
  Lock, 
  Compass, 
  UserCheck 
} from 'lucide-react';

interface TableManagementProps {
  tables: Table[];
  customers: Customer[];
  onUpdateTableStatus: (tableId: string, status: TableStatus) => Promise<void>;
  onAddTable: (table: Omit<Table, 'id'>) => Promise<void>;
}

export default function TableManagement({ 
  tables, 
  customers, 
  onUpdateTableStatus, 
  onAddTable 
}: TableManagementProps) {
  const [activeTableId, setActiveTableId] = useState<string | null>(null);
  const [isNewTableModalOpen, setIsNewTableModalOpen] = useState(false);
  
  // Custom states for new table
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState(4);

  // Reservation Form State
  const [reserveCustId, setReserveCustId] = useState('');
  const [reserveTime, setReserveTime] = useState('19:00');
  const [reserveNotes, setReserveNotes] = useState('');

  // Selected table helper
  const selectedTableInstance = tables.find(t => t.id === activeTableId);

  const getStatusColor = (status: TableStatus) => {
    switch (status) {
      case 'Available': return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/50';
      case 'Occupied': return 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/50';
      case 'Reserved': return 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100/50';
      case 'Cleaning': return 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/50';
    }
  };

  const handleUpdateStatus = async (status: TableStatus) => {
    if (!activeTableId) return;
    try {
      await onUpdateTableStatus(activeTableId, status);
      setActiveTableId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReserveTable = async () => {
    if (!activeTableId) return;
    try {
      await onUpdateTableStatus(activeTableId, 'Reserved');
      alert(`Table successfully reserved for ${reserveCustId ? customers.find(c => c.id === reserveCustId)?.name : 'Guest'} at ${reserveTime}!`);
      setActiveTableId(null);
      setReserveCustId('');
      setReserveNotes('');
    } catch (err) {
      console.error(err);
    }
  };

  const createTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableNumber) return;
    try {
      await onAddTable({
        table_number: tableNumber,
        capacity,
        status: 'Available',
        x: 100 + Math.floor(Math.random() * 300),
        y: 100 + Math.floor(Math.random() * 200)
      });
      setIsNewTableModalOpen(false);
      setTableNumber('');
      setCapacity(4);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6" id="table-layout-hub">
      
      {/* Header and Add button */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Seat Layout & Reservations</h2>
          <p className="text-slate-500 text-xs mt-0.5">Control live dining room occupancy map</p>
        </div>
        <button
          onClick={() => setIsNewTableModalOpen(true)}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer leading-none shadow-sm transition-all"
        >
          <Plus className="h-4 w-4" /> Add Table Map
        </button>
      </div>

      {/* Main floor grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* INTERACTIVE TABLE GRID */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 min-h-[480px]">
          <div className="flex items-center justify-between border-b border-slate-50 pb-4 mb-6">
            <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-500" /> Dining Room Visual Floor
            </h3>
            
            {/* Status Legend */}
            <div className="flex flex-wrap gap-2 text-[10px] font-bold">
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full">Available</span>
              <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-full">Occupied</span>
              <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-full">Reserved</span>
              <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">Cleaning</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" id="table-visual-floor">
            {tables.map(table => (
              <div
                key={table.id}
                onClick={() => setActiveTableId(table.id)}
                className={`border p-5 rounded-2xl cursor-pointer text-center select-none shadow-sm transition-all duration-200 border-dashed ${
                  activeTableId === table.id ? 'ring-2 ring-indigo-500 bg-indigo-50/10 scale-[1.03]' : ''
                } ${getStatusColor(table.status)}`}
              >
                <div className="mx-auto h-12 w-12 rounded-full border border-current/20 flex items-center justify-center font-bold font-mono text-sm shadow-sm bg-white mb-3">
                  {table.table_number.replace('Table ', 'T')}
                </div>
                <h4 className="font-extrabold text-sm tracking-tight">{table.table_number}</h4>
                <div className="flex justify-center items-center gap-1.5 mt-2 text-xs font-semibold opacity-75">
                  <Users className="h-3.5 w-3.5" />
                  <span>Max {table.capacity} Pax</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SIDE DETAIL PANEL */}
        <div className="lg:col-span-4 space-y-4">
          
          {selectedTableInstance ? (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm">{selectedTableInstance.table_number} Controls</h3>
                  <span className="text-xs text-slate-400">Manage state or reservate table</span>
                </div>
                <button onClick={() => setActiveTableId(null)} className="text-xs text-slate-400 font-bold hover:text-slate-600">
                  Close
                </button>
              </div>

              {/* Status indicators */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Set Dining Status</label>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    onClick={() => handleUpdateStatus('Available')}
                    className="py-2 px-3 border border-emerald-100 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100/70 cursor-pointer"
                  >
                    Set Available
                  </button>
                  <button
                    onClick={() => handleUpdateStatus('Occupied')}
                    className="py-2 px-3 border border-rose-100 bg-rose-50 text-rose-700 rounded-xl hover:bg-rose-100/70 cursor-pointer"
                  >
                    Set Occupied
                  </button>
                  <button
                    onClick={() => handleUpdateStatus('Cleaning')}
                    className="py-2 px-3 border border-indigo-100 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100/70 cursor-pointer col-span-2 text-center"
                  >
                    Send to Cleaning (Vacate)
                  </button>
                </div>
              </div>

              {/* Reservation system control of table */}
              <div className="space-y-3 pt-3 border-t border-slate-50">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Log Reservate Ticket</label>
                
                <div className="space-y-2">
                  <select
                    value={reserveCustId}
                    onChange={(e) => setReserveCustId(e.target.value)}
                    className="w-full text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  >
                    <option value="">Guest Walk-In</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                    ))}
                  </select>

                  <div className="flex gap-2">
                    <input
                      type="time"
                      value={reserveTime}
                      onChange={(e) => setReserveTime(e.target.value)}
                      className="text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none w-1/2"
                    />
                    <input
                      type="text"
                      placeholder="Notes (e.g., Birthday)"
                      value={reserveNotes}
                      onChange={(e) => setReserveNotes(e.target.value)}
                      className="text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none w-1/2"
                    />
                  </div>

                  <button
                    onClick={handleReserveTable}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-amber-500/10 cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" /> Register Reservation
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 p-8 rounded-2xl text-center text-slate-400 space-y-1.5">
              <Sparkles className="mx-auto h-8 w-8 text-slate-300" />
              <h4 className="font-semibold text-slate-600 text-sm">Interactive Inspector</h4>
              <p className="text-xs max-w-xs mx-auto">Click any Dine-In table on the floor layout to manage room status and reservations.</p>
            </div>
          )}

          {/* Quick Stats overview */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-3.5">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Capacities Breakdown</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Vacant Spot Check</span>
                <span className="font-mono font-bold text-emerald-600">
                  {tables.filter(t => t.status === 'Available').length} tables
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Active Table checks</span>
                <span className="font-mono font-bold text-rose-500">
                  {tables.filter(t => t.status === 'Occupied').length} tables
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Reserved tables today</span>
                <span className="font-mono font-bold text-amber-500">
                  {tables.filter(t => t.status === 'Reserved').length} tables
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* New table modal */}
      {isNewTableModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-sm">Create New Plan Table</h3>
              <button onClick={() => setIsNewTableModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Compass className="h-4 w-4 text-slate-500" />
              </button>
            </div>

            <form onSubmit={createTable} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Table Label / ID</label>
                <input
                  type="text"
                  placeholder="e.g. Table 7"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Sitting Capacity</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl"
              >
                Add Table to Floor
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
