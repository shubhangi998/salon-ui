import React, { useEffect, useState } from 'react';
import {
  Plus,
  X,
  Receipt,
  LayoutDashboard,
  Scissors,
  Users,
  UserCircle,
  CreditCard,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { STORAGE_KEYS, TABS } from '../constants/appData';
import { formatDate, formatDateTime, isToday } from '../utils/dateUtils';
import { formatCurrency } from '../utils/currencyUtils';
import { uid } from '../utils/idUtils';
import customerService from '../services/customerService';
import employeeService from '../services/employeeService';
import catalogService from '../services/catalogService';
import billService from '../services/billService';
import Dashboard from './screens/Dashboard';
import NewBillScreen from './screens/NewBillScreen';
import BillsList from './screens/BillsList';
import CatalogScreen from './screens/CatalogScreen';
import StaffScreen from './screens/StaffScreen';
import CustomersScreen from './screens/CustomersScreen';

export default function SalonBillingApp() {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [catalog, setCatalog] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bills, setBills] = useState([]);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function safeGet(key) {
      try {
        const res = await window.storage.get(key, true);
        return res ? JSON.parse(res.value) : [];
      } catch {
        return [];
      }
    }

    async function load() {

      let bu = [];
      try {
        bu = await billService.getAll();
      } catch {
        bu = await safeGet(STORAGE_KEYS.bills);
      }

      
      let su = [];
      try {
        su = await catalogService.getAll();
      } catch {
        su = await safeGet(STORAGE_KEYS.catalog);
      }

      let eu = [];
      try {
        eu = await employeeService.getAll();
      } catch {
        eu = await safeGet(STORAGE_KEYS.employees);
      }

      let cu = [];
      try {
        cu = await customerService.getAll();
      } catch {
        cu = await safeGet(STORAGE_KEYS.customers);
      }
      
      if (!cancelled) {
        setCatalog(su);
        setEmployees(eu);
        setCustomers(cu);


      // set customerName for each bill based on customerId of customer in customers list
      bu = billService.getAllWithCustomerNames(bu,cu);

        setBills(bu);
        setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  }

  async function persist(key, value) {
    try {
      const result = await window.storage.set(key, JSON.stringify(value), true);
      if (!result) showToast('Could not save changes');
    } catch {
      showToast('Could not save changes');
    }
  }

  function updateCatalog(next) {
    setCatalog(next);
    persist(STORAGE_KEYS.catalog, next);
  }

  function updateEmployees(next) {
    setEmployees(next);
    persist(STORAGE_KEYS.employees, next);
  }

  function updateCustomers(next) {
    setCustomers(next);
    persist(STORAGE_KEYS.customers, next);
  }

  function updateBills(next) {
    setBills(next);
    persist(STORAGE_KEYS.bills, next);
  }

  async function saveBill(draft) {
    const billNumber = 'B' + String(bills.length + 1).padStart(4, '0');
    const status = draft.paidAmount <= 0 ? 'UNPAID' : draft.remainingAmount <= 0 ? 'PAID' : 'PARTIAL';
    const bill = { ...draft, id: uid(), billNumber, status, createdAt: new Date().toISOString() };
    try {
      const created = await billService.create(bill);
      updateBills([...bills, created]);
      showToast(`${billNumber} saved`);
      return created;
    } catch {
      updateBills([...bills, bill]);
      showToast(`${billNumber} saved locally`);
      return bill;
    }
  }

  function addPayment(billId, amount, mode) {
    const next = bills.map((bill) => {
      if (bill.id !== billId) return bill;
      const payment = { id: uid(), amount, mode, paidAt: new Date().toISOString() };
      const paidAmount = bill.paidAmount + amount;
      const remainingAmount = Math.max(bill.discountedAmount - paidAmount, 0);
      const status = remainingAmount <= 0 ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'UNPAID';
      return { ...bill, paidAmount, remainingAmount, status, payments: [...bill.payments, payment] };
    });
    updateBills(next);
    showToast('Payment recorded');
  }

  async function createCustomer(name, phone) {
    const customerData = { name, phone };
    try {
      const created = await customerService.create(customerData);
      const customer = { ...created, createdAt: created.createdAt || new Date().toISOString() };
      const next = [...customers, customer];
      updateCustomers(next);
      return customer;
    } catch {
      const customer = { id: uid(), name, phone, createdAt: new Date().toISOString() };
      const next = [...customers, customer];
      updateCustomers(next);
      return customer;
    }
  }

  async function saveCustomer(customer) {
    const exists = customers.some((c) => c.id === customer.id);
    if (exists) {
      try {
        const updated = await customerService.update(customer);
        const next = customers.map((c) => (c.id === customer.id ? { ...updated, createdAt: updated.createdAt || c.createdAt } : c));
        updateCustomers(next);
        showToast('Customer saved');
        return updated;
      } catch {
        const next = customers.map((c) => (c.id === customer.id ? customer : c));
        updateCustomers(next);
        showToast('Customer saved locally');
        return customer;
      }
    }

    try {
      const created = await customerService.create({ name: customer.name, phone: customer.phone });
      const next = [...customers, { ...created, createdAt: created.createdAt || new Date().toISOString() }];
      updateCustomers(next);
      showToast('Customer saved');
      return created;
    } catch {
      const fallback = { id: uid(), name: customer.name, phone: customer.phone, createdAt: new Date().toISOString() };
      const next = [...customers, fallback];
      updateCustomers(next);
      showToast('Customer saved locally');
      return fallback;
    }
  }

  async function deleteCustomer(id) {
    try {
      await customerService.remove(id);
    } catch {
      showToast('Could not delete customer from server');
    }

    updateCustomers(customers.filter((customer) => customer.id !== id));
    showToast('Customer removed');
  }

  async function saveService(service) {
    try {
      const created = await catalogService.create(service);
      const next = [...catalog, { ...created, createdAt: created.createdAt || new Date().toISOString() }];
      updateCatalog(next);
      showToast('Service saved');
      return created;
    } catch {
      const fallback = { id: uid(), name: service.name, price: service.price, createdAt: new Date().toISOString() };
      const next = [...catalog, fallback];
      updateCatalog(next);
      showToast('Service saved locally');
      return fallback;
    }
  }

  function toggleServiceActive(id) {
    updateCatalog(catalog.map((item) => (item.id === id ? { ...item, isActive: item.isActive === false } : item)));
  }

  function deleteService(id) {
    updateCatalog(catalog.filter((item) => item.id !== id));
    showToast('Service removed');
  }

  async function saveEmployee(employee) {
    const exists = employees.some((item) => item.id === employee.id);

    if (exists) {
      try {
        const updated = await employeeService.update(employee);
        updateEmployees(employees.map((item) => (item.id === employee.id ? updated : item)));
        showToast('Staff saved');
        return updated;
      } catch {
        updateEmployees(employees.map((item) => (item.id === employee.id ? employee : item)));
        showToast('Staff saved locally');
        return employee;
      }
    }

    try {
      const created = await employeeService.create(employee);
      updateEmployees([...employees, created]);
      showToast('Staff saved');
      return created;
    } catch {
      const fallback = { ...employee, id: uid() };
      updateEmployees([...employees, fallback]);
      showToast('Staff saved locally');
      return fallback;
    }
  }

  async function toggleEmployeeActive(id) {
    updateEmployees(employees.map((item) => (item.id === id ? { ...item, isActive: item.isActive === false } : item)));
  }

  function deleteEmployee(id) {
    updateEmployees(employees.filter((item) => item.id !== id));
    showToast('Staff member removed');
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <Loader2 size={28} className="spinner" />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="branding">
            <div className="brand-icon">
              <Scissors size={20} />
            </div>
            <div>
              <p>SALON STUDIO</p>
              <h1>Salon billing</h1>
              <p className="subtitle">Local billing & service tracker with invoices, customers, and staff.</p>
            </div>
          </div>

          <nav className="tab-list">
            {TABS.map((tabItem) => (
              <button
                key={tabItem.id}
                onClick={() => setTab(tabItem.id)}
                className={`tab-button ${tab === tabItem.id ? 'active' : ''}`}
              >
                <tabItem.icon size={16} /> {tabItem.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {tab === 'dashboard' && <Dashboard bills={bills} customers={customers} catalog={catalog} onNavigate={setTab} />}
        {tab === 'newbill' && (
          <NewBillScreen
            catalog={catalog}
            employees={employees}
            customers={customers}
            onCreateCustomer={createCustomer}
            onSaveBill={saveBill}
            onNavigate={setTab}
          />
        )}
        {tab === 'bills' && <BillsList bills={bills} onAddPayment={addPayment} onNavigate={setTab} />}
        {tab === 'catalog' && <CatalogScreen catalog={catalog} onSave={saveService} onToggleActive={toggleServiceActive} onDelete={deleteService} />}
        {tab === 'staff' && <StaffScreen employees={employees} onSave={saveEmployee} onToggleActive={toggleEmployeeActive} onDelete={deleteEmployee} />}
        {tab === 'customers' && <CustomersScreen customers={customers} bills={bills} onSave={saveCustomer} onDelete={deleteCustomer} />}
      </main>

      {toast && (
        <div className="toast-message">
          {toast}
        </div>
      )}
    </div>
  );
}
