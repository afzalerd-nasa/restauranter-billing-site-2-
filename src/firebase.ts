import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  initializeFirestore,
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  getDocFromServer 
} from 'firebase/firestore';
import { Table, Category, MenuItem, InventoryItem, Employee, Customer } from './types';

// Embedded configuration matching firebase-applet-config.json for maximum compilation resilience
const firebaseConfig = {
  projectId: "gen-lang-client-0333958960",
  appId: "1:407987450526:web:0515bb0958a064fe42818f",
  apiKey: "AIzaSyBcMnv-LliZsJSJMUtuwo1K___2C5Sljfs",
  authDomain: "gen-lang-client-0333958960.firebaseapp.com",
  storageBucket: "gen-lang-client-0333958960.firebasestorage.app",
  messagingSenderId: "407987450526",
};

const databaseId = "ai-studio-d2bf1326-3656-4b87-be84-ed23e3c60291";

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with custom databaseId
const db = getFirestore(app, databaseId);

// Test Firestore database connectivity as per critical guideline
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test-connection', 'handshake'));
    console.log("Hiba Cloud: Firestore Connection Active");
  } catch (error) {
    if (error instanceof Error && error.message.includes('offline')) {
      console.warn("Hiba Cloud: Firestore client is offline, running in local fallback cache mode.");
    } else {
      console.error("Hiba Cloud Connection Test Error: ", error);
    }
  }
}
testConnection();

// Initial lists to seed if empty
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', category_name: 'Starters' },
  { id: 'cat-2', category_name: 'Main Course' },
  { id: 'cat-3', category_name: 'Beverages' },
  { id: 'cat-4', category_name: 'Desserts' }
];

const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: 'm-1',
    category_id: 'cat-1',
    item_name: 'Crispy Garlic Bread',
    description: 'Toasted baguette with garlic butter, parsley, and melted mozzarella.',
    price: 180,
    image: 'https://images.unsplash.com/photo-1544982503-9f984c14501a?auto=format&fit=crop&q=80&w=200',
    is_available: true,
    variants: ['Regular', 'Cheese Loaded'],
    addons: [{ name: 'Extra Cheese', price: 40 }, { name: 'Jalapenos', price: 20 }]
  },
  {
    id: 'm-2',
    category_id: 'cat-1',
    item_name: 'Spicy Paneer Tikka',
    description: 'Clay oven cooked cottage cheese chunks marinated in spices.',
    price: 320,
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&q=80&w=200',
    is_available: true,
    addons: [{ name: 'Mint Chutney', price: 10 }]
  },
  {
    id: 'm-3',
    category_id: 'cat-2',
    item_name: 'Butter Chicken Roast',
    description: 'Tender chicken marinated overnight, roasted and cooked in velvety tomato gravy.',
    price: 420,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&q=80&w=200',
    is_available: true,
    variants: ['Half Portion', 'Full Portion'],
    addons: [{ name: 'Butter Naan Combo', price: 60 }]
  },
  {
    id: 'm-4',
    category_id: 'cat-2',
    item_name: 'Hyderabadi Dum Biryani',
    description: 'Fragrant basmati rice layered with spiced paneer/vegetables and saffron.',
    price: 350,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=200',
    is_available: true,
    variants: ['Paneer Dum', 'Veg Dum']
  },
  {
    id: 'm-5',
    category_id: 'cat-3',
    item_name: 'Masala Chai',
    description: 'Traditional spiced tea brewed with whole milk and fresh cardamoms.',
    price: 80,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=200',
    is_available: true
  },
  {
    id: 'm-6',
    category_id: 'cat-3',
    item_name: 'Mint Mojito Mocktail',
    description: 'Refreshing crush of fresh mint, line juice, sugar and fizzy soda.',
    price: 160,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=200',
    is_available: true
  },
  {
    id: 'm-7',
    category_id: 'cat-4',
    item_name: 'Chocolate Lava Cake',
    description: 'Warm liquid-centered rich chocolate sponge cake served with ice cream.',
    price: 240,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=200',
    is_available: true
  },
  {
    id: 'm-8',
    category_id: 'cat-4',
    item_name: 'Pistachio Kulfi',
    description: 'Traditional slow-reduced creamy Indian ice cream enriched with nuts.',
    price: 150,
    image: 'https://images.unsplash.com/photo-1505394033-41a830213543?auto=format&fit=crop&q=80&w=200',
    is_available: true
  }
];

const DEFAULT_TABLES: Table[] = [
  { id: 'T1', table_number: 'Table 1', capacity: 2, status: 'Available', x: 120, y: 150 },
  { id: 'T2', table_number: 'Table 2', capacity: 4, status: 'Occupied', x: 280, y: 150 },
  { id: 'T3', table_number: 'Table 3', capacity: 4, status: 'Available', x: 440, y: 150 },
  { id: 'T4', table_number: 'Table 4', capacity: 6, status: 'Reserved', x: 120, y: 320 },
  { id: 'T5', table_number: 'Table 5', capacity: 2, status: 'Cleaning', x: 280, y: 320 },
  { id: 'T6', table_number: 'Table 6', capacity: 8, status: 'Available', x: 440, y: 320 }
];

const DEFAULT_INVENTORY: InventoryItem[] = [
  { id: 'inv-1', item_name: 'Basmati Rice', stock_quantity: 45, unit: 'kg', supplier: 'Classic Grains Ltd', min_stock_alert: 15 },
  { id: 'inv-2', item_name: 'Paneer / Cottage Cheese', stock_quantity: 12, unit: 'kg', supplier: 'Pure Dairy Farms', min_stock_alert: 5 },
  { id: 'inv-3', item_name: 'Chicken Thigh Boneless', stock_quantity: 25, unit: 'kg', supplier: 'Standard Poultry', min_stock_alert: 10 },
  { id: 'inv-4', item_name: 'Fresh Mint Leaves', stock_quantity: 3, unit: 'kg', supplier: 'Green-Gro Suppliers', min_stock_alert: 1 },
  { id: 'inv-5', item_name: 'Amul Salted Butter', stock_quantity: 18, unit: 'kg', supplier: 'Pure Dairy Farms', min_stock_alert: 6 },
  { id: 'inv-6', item_name: 'Fresh Mozzarella', stock_quantity: 4, unit: 'kg', supplier: 'Gourmet Cheese Co', min_stock_alert: 5 }
];

const DEFAULT_EMPLOYEES: Employee[] = [
  { id: 'emp-1', name: 'John Doe', role: 'Manager', salary: 45000, email: 'john@hiba.cloud', attendance: {} },
  { id: 'emp-2', name: 'Rita Patel', role: 'Cashier', salary: 28000, email: 'rita@hiba.cloud', attendance: {} },
  { id: 'emp-3', name: 'Amit Sharma', role: 'Waiter', salary: 18000, email: 'amit@hiba.cloud', attendance: {} },
  { id: 'emp-4', name: 'Chef Sanjeev', role: 'Kitchen Staff', salary: 55000, email: 'sanjeev@hiba.cloud', attendance: {} }
];

const DEFAULT_CUSTOMERS: Customer[] = [
  { id: 'cust-1', name: 'Rahul Khanna', phone: '9876543210', email: 'rahul@gmail.com', address: 'B-402, Sea Breeze, Mumbai', loyalty_points: 320 },
  { id: 'cust-2', name: 'Sneha Reddy', phone: '8765432109', email: 'sneha@yahoo.com', address: 'House 42, Jubilee Hills, Hyderabad', loyalty_points: 150 },
  { id: 'cust-3', name: 'Vikram Grover', phone: '7654321098', email: 'vikram@outlook.com', address: 'Sec 15, Golf Course Rd, Gurgaon', loyalty_points: 80 }
];

// Seed initial database state if collections are empty
export async function seedDatabaseIfEmpty() {
  try {
    const tableSnap = await getDocs(collection(db, 'tables'));
    if (tableSnap.empty) {
      console.log('Hiba Cloud: Empty Database. Seeding default data...');
      
      // Seed Categories
      for (const cat of DEFAULT_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), cat);
      }
      
      // Seed Menu Items
      for (const item of DEFAULT_MENU_ITEMS) {
        await setDoc(doc(db, 'menu', item.id), item);
      }
      
      // Seed Tables
      for (const tab of DEFAULT_TABLES) {
        await setDoc(doc(db, 'tables', tab.id), tab);
      }
      
      // Seed Inventory
      for (const inv of DEFAULT_INVENTORY) {
        await setDoc(doc(db, 'inventory', inv.id), inv);
      }
      
      // Seed Employees
      for (const emp of DEFAULT_EMPLOYEES) {
        await setDoc(doc(db, 'employees', emp.id), emp);
      }

      // Seed Customers
      for (const cust of DEFAULT_CUSTOMERS) {
        await setDoc(doc(db, 'customers', cust.id), cust);
      }
      
      console.log('Hiba Cloud: Database successfully seeded!');
    } else {
      console.log('Hiba Cloud: Database contains records. Seeding skipped.');
    }
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
}

export { db };
