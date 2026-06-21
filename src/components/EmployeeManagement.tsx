import React, { useState } from 'react';
import { Employee } from '../types';
import { 
  Users, 
  Plus, 
  Calendar, 
  DollarSign, 
  UserCheck, 
  FileCheck, 
  FileText, 
  Trash2, 
  Compass, 
  Sparkles,
  CheckCircle,
  HeartCrack,
  Clock
} from 'lucide-react';

interface EmployeeManagementProps {
  employees: Employee[];
  onAddEmployee: (employee: Omit<Employee, 'id' | 'attendance'>) => Promise<void>;
  onMarkAttendance: (id: string, date: string, status: 'Present' | 'Absent' | 'Half-Day') => Promise<void>;
}

export default function EmployeeManagement({ 
  employees, 
  onAddEmployee, 
  onMarkAttendance 
}: EmployeeManagementProps) {
  
  // States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [role, setRole] = useState('Waiter');
  const [salary, setSalary] = useState<number>(18000);
  const [email, setEmail] = useState('');

  const activeDate = new Date().toISOString().split('T')[0];

  const submitEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || salary <= 0) return;
    try {
      await onAddEmployee({
        name,
        role,
        salary,
        email: email || `${name.toLowerCase().replace(' ', '')}@hiba.cloud`
      });
      setName('');
      setRole('Waiter');
      setSalary(18000);
      setEmail('');
      setIsModalOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const selectEmployeeInstance = employees.find(e => e.id === selectedEmpId);

  return (
    <div className="space-y-6" id="staff-workspace-container">
      
      {/* Employee Title block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Active Employee rosters & Clock-In</h2>
          <p className="text-slate-500 text-xs mt-0.5">Control staff files, roster wages, shifts, and digital clock cards</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-slate-950/15"
        >
          <Plus className="h-4 w-4" /> Add Roster Staff
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Staff registry listing */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          
          <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 text-sm flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-500" /> Active Roster Ledger
            </h3>
            <span className="text-[10px] bg-sky-550/10 text-sky-700 font-bold px-2 py-0.5 rounded-full">
              {employees.length} active crew
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-4 px-6">Workplace Employee</th>
                  <th className="py-4 px-6 font-sans">Role Designation</th>
                  <th className="py-4 px-6">Roster Wage (₹)</th>
                  <th className="py-4 px-6 text-right">Attendance Clocks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map(emp => {
                  const todayStatus = emp.attendance?.[activeDate] || 'Absent';
                  return (
                    <tr 
                      key={emp.id} 
                      onClick={() => setSelectedEmpId(emp.id)}
                      className={`hover:bg-slate-50/50 transition-colors cursor-pointer ${
                        selectedEmpId === emp.id ? 'bg-sky-50/30' : ''
                      }`}
                    >
                      <td className="py-3.5 px-6 space-y-0.5">
                        <p className="font-bold text-slate-800 text-sm">{emp.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{emp.email}</p>
                      </td>
                      <td className="py-3.5 px-6 font-semibold text-slate-500">{emp.role}</td>
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-700">₹{emp.salary.toLocaleString()}/mo</td>
                      <td className="py-3.5 px-6 text-right">
                        <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] border tracking-wider ${
                          todayStatus === 'Present' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-105' 
                            : todayStatus === 'Half-Day'
                            ? 'bg-amber-50 text-amber-700 border-amber-105'
                            : 'bg-rose-50 text-rose-700 border-rose-105'
                        }`}>
                          {todayStatus === 'Present' ? 'Present' : todayStatus === 'Half-Day' ? 'Half Shift' : 'Absent today'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>

        {/* Attendance card clock controls */}
        <div className="lg:col-span-4 space-y-4">
          
          {selectEmployeeInstance ? (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm">Attendance logs</h3>
                  <span className="text-xs text-slate-400">{selectEmployeeInstance.name}</span>
                </div>
                <button onClick={() => setSelectedEmpId(null)} className="text-slate-400 font-bold hover:text-slate-600">
                  Close
                </button>
              </div>

              {/* Attendance action clock */}
              <div className="space-y-2.5">
                <p className="text-[10px] uppercase font-bold text-slate-400">Shift Clocks ({activeDate})</p>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold text-center">
                  <button
                    onClick={() => onMarkAttendance(selectEmployeeInstance.id, activeDate, 'Present')}
                    className="py-2.5 bg-emerald-50 border border-emerald-250 text-emerald-750 rounded-xl hover:bg-emerald-100 cursor-pointer"
                  >
                    Mark Present
                  </button>
                  <button
                    onClick={() => onMarkAttendance(selectEmployeeInstance.id, activeDate, 'Half-Day')}
                    className="py-2.5 bg-amber-50 border border-amber-250 text-amber-750 rounded-xl hover:bg-amber-100 cursor-pointer"
                  >
                    Set Half-Day
                  </button>
                  <button
                    onClick={() => onMarkAttendance(selectEmployeeInstance.id, activeDate, 'Absent')}
                    className="py-2.5 bg-rose-50 border border-rose-250 text-rose-750 rounded-xl hover:bg-rose-100 cursor-pointer"
                  >
                    Set Absent
                  </button>
                </div>
              </div>

              {/* Attendance History list */}
              <div className="space-y-2.5 pt-3 border-t border-slate-50 text-xs">
                <p className="text-[10px] uppercase font-bold text-slate-400 text-left">Shift ledger history</p>
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                  {Object.entries(selectEmployeeInstance.attendance || {}).length === 0 ? (
                    <div className="text-left text-slate-400 py-4 text-xs font-semibold">
                      No active logs logged on registry
                    </div>
                  ) : (
                    Object.entries(selectEmployeeInstance.attendance || {}).map(([date, status]) => (
                      <div key={date} className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <span className="font-mono font-bold text-slate-600">{date}</span>
                        <span className={`font-bold text-[10px] ${
                          status === 'Present' ? 'text-emerald-600' : status === 'Half-Day' ? 'text-amber-500' : 'text-rose-500'
                        }`}>{status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 p-8 rounded-2xl text-center text-slate-400 space-y-1.5">
              <Calendar className="mx-auto h-8 w-8 text-indigo-400" />
              <h4 className="font-semibold text-slate-600 text-sm">Shift Attendance Inspector</h4>
              <p className="text-xs max-w-xs mx-auto">Select any active employee on the list to clock present, half-shifts, or inspect attendance histories.</p>
            </div>
          )}

          {/* Quick wages summary block */}
          <div className="bg-indigo-950 text-white p-5 rounded-2xl shadow-sm border border-indigo-900 space-y-3.5">
            <h3 className="font-extrabold text-amber-400 text-xs uppercase tracking-wider flex items-center gap-1">
              <Clock className="h-4 w-4" /> Salaries liability summary
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-indigo-200 font-semibold">
                <span>Roster Payroll Count</span>
                <span className="font-mono font-bold text-white">
                  ₹{employees.reduce((sum, e) => sum + e.salary, 0).toLocaleString()}/mo
                </span>
              </div>
              <div className="flex justify-between text-xs text-indigo-200 font-semibold">
                <span>Direct Cashier wage</span>
                <span className="font-mono font-bold text-white">
                  ₹{(employees.find(e => e.role==='Cashier')?.salary || 28000).toLocaleString()}/mo
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Roster crew creator modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Register crew to Roster</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus className="h-4 w-4 rotate-45" />
              </button>
            </div>

            <form onSubmit={submitEmployee} className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="space-y-1">
                <label>Employee Name</label>
                <input
                  type="text"
                  placeholder="e.g. Amit Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Roster Duties</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                  >
                    <option value="Manager">Manager</option>
                    <option value="Cashier">Cashier</option>
                    <option value="Waiter">Waiter</option>
                    <option value="Kitchen Staff">Kitchen Staff</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label>Consolidated Salary (₹/mo)</label>
                  <input
                    type="number"
                    value={salary || ''}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label>Email ID (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. amit@hiba.cloud"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-sm"
              >
                Register Employee roster
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
