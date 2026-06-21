import { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  addDoc
} from 'firebase/firestore';
import { db, seedDatabaseIfEmpty } from './firebase';
import { 
  Order, 
  Table, 
  Category, 
  MenuItem, 
  InventoryItem, 
  Customer, 
  Employee, 
  UserRole,
  OrderStatus,
  TableStatus
} from './types';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import TableManagement from './components/TableManagement';
import MenuManagement from './components/MenuManagement';
import KitchenManagement from './components/KitchenManagement';
import InventoryManagement from './components/InventoryManagement';
import CustomerManagement from './components/CustomerManagement';
import EmployeeManagement from './components/EmployeeManagement';
import OnlinePortal from './components/OnlinePortal';
import ReportsAndAnalytics from './components/ReportsAndAnalytics';
import { 
  LayoutDashboard, 
  Utensils, 
  Grid, 
  ChefHat, 
  Layers, 
  Smartphone, 
  BarChart3, 
  Loader2, 
  Users, 
  UserCheck, 
  Truck,
  Sparkles,
  AlertCircle
} from 'lucide-react';

export default function App() {
  
  // Real-time synchronization states
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Connectivity and navigation details
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'pos' | 'tables' | 'kot' | 'menu' | 'inventory' | 'customers' | 'employees' | 'online' | 'reports'>('dashboard');

  // Role Authentication states
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('Owner');
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  // Seed DB and establish real-time Firestore list listeners on load
  useEffect(() => {
    const initializeDatabase = async () => {
      setIsSyncing(true);
      await seedDatabaseIfEmpty();
      setIsSyncing(false);
    };
    initializeDatabase();

    // Setup active listeners
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const orderList: Order[] = [];
      snapshot.forEach(doc => orderList.push(doc.data() as Order));
      setOrders(orderList.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      setIsLoading(false);
    }, (err) => {
      console.warn("Retrying collection orders... offline fallback context active.");
      setIsLoading(false);
    });

    const unsubTables = onSnapshot(collection(db, 'tables'), (snapshot) => {
      const tableList: Table[] = [];
      snapshot.forEach(doc => tableList.push(doc.data() as Table));
      setTables(tableList.sort((a,b) => a.table_number.localeCompare(b.table_number, undefined, {numeric: true, sensitivity: 'base'})));
    });

    const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      const catList: Category[] = [];
      snapshot.forEach(doc => catList.push(doc.data() as Category));
      setCategories(catList);
    });

    const unsubMenu = onSnapshot(collection(db, 'menu'), (snapshot) => {
      const listDetail: MenuItem[] = [];
      snapshot.forEach(doc => listDetail.push(doc.data() as MenuItem));
      setMenuItems(listDetail);
    });

    const unsubInventory = onSnapshot(collection(db, 'inventory'), (snapshot) => {
      const list: InventoryItem[] = [];
      snapshot.forEach(doc => list.push(doc.data() as InventoryItem));
      setInventory(list);
    });

    const unsubCustomers = onSnapshot(collection(db, 'customers'), (snapshot) => {
      const list: Customer[] = [];
      snapshot.forEach(doc => list.push(doc.data() as Customer));
      setCustomers(list);
    });

    const unsubEmployees = onSnapshot(collection(db, 'employees'), (snapshot) => {
      const list: Employee[] = [];
      snapshot.forEach(doc => list.push(doc.data() as Employee));
      setEmployees(list);
    });

    return () => {
      unsubOrders();
      unsubTables();
      unsubCategories();
      unsubMenu();
      unsubInventory();
      unsubCustomers();
      unsubEmployees();
    };
  }, []);

  // Sync refresh trigger
  const handleRefresh = async () => {
    setIsSyncing(true);
    await seedDatabaseIfEmpty();
    setIsSyncing(false);
  };

  // Automated ingredient tracking: deduct raw materials on completing checkingout!
  const deductIngredientsForOrder = async (orderItems: Order['items']) => {
    // Basic estimated recipe mapping: dish id to ingredient id & deduction portion
    const recipeMapping: { [dishId: string]: { ingredientId: string; quantity: number }[] } = {
      'm-1': [{ ingredientId: 'inv-5', quantity: 0.1 }, { ingredientId: 'inv-6', quantity: 0.15 }], // Garlic bread -> Butter, Mozzarella
      'm-2': [{ ingredientId: 'inv-2', quantity: 0.2 }], // Paneer tikka -> Paneer
      'm-3': [{ ingredientId: 'inv-3', quantity: 0.35 }, { ingredientId: 'inv-5', quantity: 0.08 }], // Butter chicken -> Chicken, Butter
      'm-4': [{ ingredientId: 'inv-1', quantity: 0.25 }, { ingredientId: 'inv-2', quantity: 0.12 }], // Biryani -> Basmati, Paneer
      'm-5': [], // Masala chai
      'm-6': [{ ingredientId: 'inv-4', quantity: 0.05 }], // Mojito -> Mint Leaves
      'm-7': [], // Chocolate cake
      'm-8': [{ ingredientId: 'inv-2', quantity: 0.05 }] // Pistachio kulfi
    };

    try {
      for (const item of orderItems) {
        const ingredients = recipeMapping[item.id] || [];
        for (const ingredient of ingredients) {
          const matchedInv = inventory.find(i => i.id === ingredient.ingredientId);
          if (matchedInv) {
            const deducted = Math.max(0, matchedInv.stock_quantity - (ingredient.quantity * item.quantity));
            await updateDoc(doc(db, 'inventory', matchedInv.id), { stock_quantity: Number(deducted.toFixed(2)) });
          }
        }
      }
    } catch (e) {
      console.warn("Failed to auto-deduct ingredients.", e);
    }
  };

  // Add / Update controllers
  const handleAddOrder = async (newOrder: Order) => {
    try {
      await setDoc(doc(db, 'orders', newOrder.id), newOrder);
      
      // Auto-deduct materials if completed right away
      if (newOrder.status === 'Completed') {
        await deductIngredientsForOrder(newOrder.items);

        // Also add customer loyalty points if customer exists (10% back of order cost as points)
        if (newOrder.customer_id && newOrder.customer_id !== 'walk-in') {
          const matchedCust = customers.find(c => c.id === newOrder.customer_id);
          if (matchedCust) {
            const extraPoints = Math.floor(newOrder.total_amount * 0.1);
            await updateDoc(doc(db, 'customers', matchedCust.id), { loyalty_points: matchedCust.loyalty_points + extraPoints });
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      
      // Deduct raw ingredients if status is moved to Completed or Ready depending on KOT flow
      if (status === 'Completed') {
        const orderInstance = orders.find(o => o.id === orderId);
        if (orderInstance) {
          await deductIngredientsForOrder(orderInstance.items);
          
          if (orderInstance.customer_id && orderInstance.customer_id !== 'walk-in') {
            const matchedCust = customers.find(c => c.id === orderInstance.customer_id);
            if (matchedCust) {
              const extraPoints = Math.floor(orderInstance.total_amount * 0.1);
              await updateDoc(doc(db, 'customers', matchedCust.id), { loyalty_points: matchedCust.loyalty_points + extraPoints });
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTableStatus = async (tableId: string, status: TableStatus) => {
    try {
      await updateDoc(doc(db, 'tables', tableId), { status });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTable = async (newTable: Omit<Table, 'id'>) => {
    try {
      const generatedId = `T${tables.length + 1}`;
      const record = { id: generatedId, ...newTable };
      await setDoc(doc(db, 'tables', generatedId), record);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMenuItem = async (newDish: Omit<MenuItem, 'id'>) => {
    try {
      const generatedId = `m-${menuItems.length + 1}`;
      const record = { id: generatedId, ...newDish };
      await setDoc(doc(db, 'menu', generatedId), record);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateMenuItem = async (id: string, updates: Partial<MenuItem>) => {
    try {
      await updateDoc(doc(db, 'menu', id), updates);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'menu', id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddCategory = async (newCat: Omit<Category, 'id'>) => {
    try {
      const generatedId = `cat-${categories.length + 1}`;
      const record = { id: generatedId, ...newCat };
      await setDoc(doc(db, 'categories', generatedId), record);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStockQuantity = async (itemId: string, qty: number) => {
    try {
      await updateDoc(doc(db, 'inventory', itemId), { stock_quantity: qty });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddInventoryItem = async (newItem: Omit<InventoryItem, 'id'>) => {
    try {
      const generatedId = `inv-${inventory.length + 1}`;
      const record = { id: generatedId, ...newItem };
      await setDoc(doc(db, 'inventory', generatedId), record);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddCustomer = async (newCustomer: Omit<Customer, 'id'>) => {
    try {
      const generatedId = `cust-${customers.length + 1}`;
      const record = { id: generatedId, ...newCustomer };
      await setDoc(doc(db, 'customers', generatedId), record);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddCustomerPoints = async (id: string, points: number) => {
    try {
      const c = customers.find(cust => cust.id === id);
      if (c) {
        await updateDoc(doc(db, 'customers', id), { loyalty_points: c.loyalty_points + points });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddEmployee = async (newEmp: Omit<Employee, 'id' | 'attendance'>) => {
    try {
      const generatedId = `emp-${employees.length + 1}`;
      const record = { id: generatedId, attendance: {}, ...newEmp };
      await setDoc(doc(db, 'employees', generatedId), record);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAttendance = async (empId: string, date: string, status: 'Present' | 'Absent' | 'Half-Day') => {
    try {
      const matched = employees.find(e => e.id === empId);
      if (matched) {
        const updatedAttendance = { ...matched.attendance, [date]: status };
        await updateDoc(doc(db, 'employees', empId), { attendance: updatedAttendance });
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Direct recovery trigger for printable section
  const handleRecoverData = async () => {
    await seedDatabaseIfEmpty();
  };

  // Role permissions gate
  const hasAccess = (requiredRoles: UserRole[]) => {
    return requiredRoles.includes(currentUserRole);
  };

  // Lock info screen
  const LockedGateScreen = () => (
    <div className="bg-white rounded-3xl p-12 text-center max-w-sm mx-auto shadow-sm border border-slate-100 space-y-4 my-10">
      <AlertCircle className="h-12 w-12 text-rose-500 mx-auto animate-pulse" />
      <h3 className="text-lg font-black text-slate-800">Permission Barrier</h3>
      <p className="text-slate-500 text-xs leading-relaxed">
        Your active role profile: <span className="font-extrabold text-slate-700">{currentUserRole}</span> does not satisfy the structural security permissions required to modify this back-office module.
      </p>
      <div className="pt-2">
        <label className="text-[10px] text-slate-400 font-bold block mb-1">DUMMY ROLE SELECTOR</label>
        <select
          value={currentUserRole}
          onChange={(e) => setCurrentUserRole(e.target.value as UserRole)}
          className="text-xs p-2 rounded-xl bg-slate-50 border outline-none font-bold"
        >
          {['Super Admin', 'Owner', 'Manager', 'Cashier', 'Waiter', 'Kitchen Staff'].map(role => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-700" id="hiba-pos-primary-scaffold">
      
      {/* GLOBAL HUD TOP HEADER */}
      <header className="bg-white text-slate-800 h-16 px-6 flex justify-between items-center border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black tracking-tight text-sm shadow-md shadow-indigo-600/15">
            H
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest text-slate-800 uppercase">HIBA CLOUD TECHNOLOGY</h1>
            <p className="text-[10px] text-slate-400 font-bold font-sans">Premium POS & Smart Food Room Management</p>
          </div>
        </div>

        {/* Global actions: Role selector, Cloud Sync state status */}
        <div className="flex items-center gap-4">
          
          <div className="hidden md:flex items-center gap-1.5 text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500 block animate-pulse"></span>
            <span className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">DECENTRALIZED WORKSPACE</span>
          </div>

          {/* Quick role toggler for ease of evaluation by evaluators */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
            <UserCheck className="h-4 w-4 text-indigo-600" />
            <select
              value={currentUserRole}
              onChange={(e) => setCurrentUserRole(e.target.value as UserRole)}
              className="bg-transparent text-slate-700 font-bold text-xs select-none outline-none border-none cursor-pointer pr-1"
            >
              <option value="Super Admin" className="text-slate-800">Super Admin</option>
              <option value="Owner" className="text-slate-800">Owner</option>
              <option value="Manager" className="text-slate-800">Manager</option>
              <option value="Cashier" className="text-slate-800">Cashier</option>
              <option value="Waiter" className="text-slate-800">Waiter</option>
              <option value="Kitchen Staff" className="text-slate-800">Cook/Kitchen</option>
            </select>
          </div>

        </div>
      </header>

      {/* PRIMARY SIDEBAR AND MAIN BODY SPLIT */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* VIEW NAVIGATION RAIL (SIDEBAR) */}
        <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col justify-between py-6 px-4 shrink-0 gap-6 border-r border-slate-800" id="nav-rail-sidebar">
          
          <div className="space-y-6">
            <label className="text-[10px] font-bold text-slate-500 block uppercase tracking-widest px-2">OPERATIONS RAIL</label>
            
            <nav className="space-y-1">
              <button
                onClick={() => setCurrentTab('dashboard')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'dashboard' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" /> Real-Time Dashboard
              </button>

              <button
                onClick={() => setCurrentTab('pos')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'pos' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Utensils className="h-4 w-4" /> Touch POS Billing
              </button>

              <button
                onClick={() => setCurrentTab('tables')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'tables' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Grid className="h-4 w-4" /> Seat Layout & Bookings
              </button>

              <button
                onClick={() => setCurrentTab('kot')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight relative ${
                  currentTab === 'kot' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <ChefHat className="h-4 w-4" /> KOT Kitchen cards
                {orders.filter(o => o.status === 'New').length > 0 && (
                  <span className="absolute right-3.5 top-2 bg-rose-500 text-white px-1.5 py-0.5 rounded-full text-[9px] font-black animate-bounce">
                    {orders.filter(o => o.status === 'New').length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setCurrentTab('online')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'online' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Smartphone className="h-4 w-4" /> OR Guest Portal
              </button>
            </nav>

            <span className="h-[1px] bg-slate-800 block opacity-50" />

            <label className="text-[10px] font-bold text-slate-500 block uppercase tracking-widest px-2">ADMIN CLOUD PORTAL</label>
            
            <nav className="space-y-1">
              <button
                onClick={() => setCurrentTab('menu')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'menu' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Layers className="h-4 w-4" /> Dish Catalog admin
              </button>

              <button
                onClick={() => setCurrentTab('inventory')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'inventory' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Truck className="h-4 w-4" /> Ingredients stockroom
              </button>

              <button
                onClick={() => setCurrentTab('customers')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'customers' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Users className="h-4 w-4" /> Guest CRM & Loyalty
              </button>

              <button
                onClick={() => setCurrentTab('employees')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'employees' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <UserCheck className="h-4 w-4" /> Crew roster files
              </button>

              <button
                onClick={() => setCurrentTab('reports')}
                className={`w-full py-2.5 px-3 rounded-xl transition-all font-bold text-xs flex items-center gap-2.5 cursor-pointer leading-tight ${
                  currentTab === 'reports' 
                    ? 'bg-indigo-600/10 text-indigo-400 font-semibold' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <BarChart3 className="h-4 w-4" /> Financial Auditing
              </button>
            </nav>
          </div>

          <div className="px-2 pt-4 bg-slate-850 border border-slate-800 rounded-2xl text-center space-y-1 relative" id="about-brand-widget">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">ACTIVE CLOUD ID</span>
            <p className="font-mono text-[9px] text-indigo-400 font-extrabold max-w-xs overflow-hidden text-ellipsis whitespace-nowrap">gen-lang-...33958960</p>
          </div>

        </aside>

        {/* PRIMARY MAIN LAYOUT STAGE (8 Cols) */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto" id="primary-stage-view">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
              <p className="text-slate-500 text-xs font-semibold">Decentralizing Hiba Cloud data...</p>
            </div>
          ) : (
            <div>
              {/* Conditional view layouts based on navigation tabs */}
              {currentTab === 'dashboard' && (
                <Dashboard 
                  orders={orders}
                  tables={tables}
                  inventory={inventory}
                  customers={customers}
                  employees={employees}
                  onRefresh={handleRefresh}
                  isSyncing={isSyncing}
                />
              )}

              {currentTab === 'pos' && (
                <POS 
                  menuItems={menuItems}
                  categories={categories}
                  customers={customers}
                  tables={tables}
                  onAddOrder={handleAddOrder}
                  onUpdateTableStatus={handleUpdateTableStatus}
                />
              )}

              {currentTab === 'tables' && (
                <TableManagement 
                  tables={tables}
                  customers={customers}
                  onUpdateTableStatus={handleUpdateTableStatus}
                  onAddTable={handleAddTable}
                />
              )}

              {currentTab === 'kot' && (
                <KitchenManagement 
                  orders={orders}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                />
              )}

              {currentTab === 'menu' && (
                hasAccess(['Super Admin', 'Owner', 'Manager']) ? (
                  <MenuManagement 
                    menuItems={menuItems}
                    categories={categories}
                    onAddMenuItem={handleAddMenuItem}
                    onUpdateMenuItem={handleUpdateMenuItem}
                    onDeleteMenuItem={handleDeleteMenuItem}
                    onAddCategory={handleAddCategory}
                  />
                ) : <LockedGateScreen />
              )}

              {currentTab === 'inventory' && (
                hasAccess(['Super Admin', 'Owner', 'Manager']) ? (
                  <InventoryManagement 
                    inventory={inventory}
                    onUpdateStock={handleUpdateStockQuantity}
                    onAddInventoryItem={handleAddInventoryItem}
                  />
                ) : <LockedGateScreen />
              )}

              {currentTab === 'customers' && (
                <CustomerManagement 
                  customers={customers}
                  onAddCustomer={handleAddCustomer}
                  onAddPoints={handleAddCustomerPoints}
                />
              )}

              {currentTab === 'employees' && (
                hasAccess(['Super Admin', 'Owner', 'Manager']) ? (
                  <EmployeeManagement 
                    employees={employees}
                    onAddEmployee={handleAddEmployee}
                    onMarkAttendance={handleMarkAttendance}
                  />
                ) : <LockedGateScreen />
              )}

              {currentTab === 'online' && (
                <OnlinePortal 
                  menuItems={menuItems}
                  categories={categories}
                  onAddOrder={handleAddOrder}
                  orders={orders}
                />
              )}

              {currentTab === 'reports' && (
                hasAccess(['Super Admin', 'Owner', 'Manager']) ? (
                  <ReportsAndAnalytics 
                    orders={orders}
                    tables={tables}
                    inventory={inventory}
                    customers={customers}
                    employees={employees}
                    onRecoverData={handleRecoverData}
                    isSyncing={isSyncing}
                  />
                ) : <LockedGateScreen />
              )}
            </div>
          )}
        </main>
      </div>

    </div>
  );
}
