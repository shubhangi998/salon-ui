import React, { useMemo, useState } from 'react';
import { Plus, Search, Receipt, Trash2 } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import Label from '../components/common/Label';
import TextInput from '../components/common/TextInput';
import Select from '../components/common/Select';
import PrimaryButton from '../components/common/PrimaryButton';
import SecondaryButton from '../components/common/SecondaryButton';
import StatusBadge from '../components/common/StatusBadge';
import { PAYMENT_MODES } from '../../constants/appData';
import { formatCurrency } from '../../utils/currencyUtils';
import { formatDateTime } from '../../utils/dateUtils';
import { uid } from '../../utils/idUtils';

function ReceiptView({ bill, onNewBill }) {
  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
        <div className="bg-teal-600 text-white px-5 py-4 text-center">
          <p className="text-sm font-medium opacity-90">Bill saved</p>
          <p className="text-xl font-semibold mt-0.5">{bill.billNumber}</p>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Customer</span>
            <span className="font-medium text-stone-900">{bill.customerName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Date</span>
            <span className="text-stone-900">{formatDateTime(bill.createdAt)}</span>
          </div>

          <div className="border-t border-dashed border-stone-300 pt-3 space-y-2">
            {bill.items?.map((item) => (
              <div key={item.lineId} className="flex justify-between text-sm">
                <div>
                  <p className="text-stone-900">{item.serviceName}</p>
                  <p className="text-xs text-stone-500">{item.employeeName}</p>
                </div>
                <span className="text-stone-900">{formatCurrency(item.price)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-500">Subtotal</span>
              <span className="text-stone-900">{formatCurrency(bill.totalAmount)}</span>
            </div>
            {bill.discountAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-stone-500">Discount</span>
                <span className="text-stone-900">− {formatCurrency(bill.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold">
              <span className="text-stone-900">Total</span>
              <span className="text-stone-900">{formatCurrency(bill.discountedAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Paid ({bill.payments?.[0]?.mode || '—'})</span>
              <span className="text-stone-900">{formatCurrency(bill.paidAmount)}</span>
            </div>
            {bill.remainingAmount > 0 && (
              <div className="flex justify-between font-medium">
                <span className="text-rose-600">Balance due</span>
                <span className="text-rose-600">{formatCurrency(bill.remainingAmount)}</span>
              </div>
            )}
          </div>

          <div className="flex justify-center pt-2">
            <StatusBadge status={bill.status} />
          </div>
        </div>
      </div>
      <PrimaryButton onClick={onNewBill} className="w-full mt-4">
        <Plus size={15} /> Create another bill
      </PrimaryButton>
    </div>
  );
}

export default function NewBillScreen({ catalog, employees, customers, onCreateCustomer, onSaveBill, onNavigate }) {
  const [customerQuery, setCustomerQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [lineItems, setLineItems] = useState([]);
  const [discountType, setDiscountType] = useState('flat');
  const [discountValue, setDiscountValue] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [savedBill, setSavedBill] = useState(null);

  const activeCatalog = catalog.filter((service) => service.isActive !== false);
  const activeEmployees = employees.filter((employee) => employee.isActive !== false);
  const selectedCustomer = customers.find((customer) => String(customer.id) === String(selectedCustomerId));

  const filteredCustomers = useMemo(() => {
    if (!customerQuery.trim()) return [];
    const lower = customerQuery.toLowerCase();
    return customers.filter((customer) => customer.name.toLowerCase().includes(lower) || customer.phone.includes(customerQuery)).slice(0, 5);
  }, [customerQuery, customers]);

  const subtotal = lineItems.reduce((sum, item) => sum + item.price, 0);
  const discountAmount = discountType === 'percent'
    ? Math.round((subtotal * (Number(discountValue) || 0)) / 100)
    : Math.min(Number(discountValue) || 0, subtotal);
  const discountedAmount = Math.max(subtotal - discountAmount, 0);
  const paidNum = Math.min(Number(paidAmount) || 0, discountedAmount);
  const remaining = Math.max(discountedAmount - paidNum, 0);

  function resetForm() {
    setSelectedCustomerId('');
    setCustomerQuery('');
    setShowNewCustomer(false);
    setNewCustName('');
    setNewCustPhone('');
    setServiceId('');
    setEmployeeId('');
    setLineItems([]);
    setDiscountType('flat');
    setDiscountValue('');
    setPaidAmount('');
    setPaymentMode('Cash');
  }

  function handleAddLineItem() {
    if (!serviceId || !employeeId) return;
    const service = catalog.find((item) => String(item.id) === String(serviceId));
    const employee = employees.find((item) => String(item.id) === String(employeeId));
    if (!service || !employee) return;
    setLineItems([
      ...lineItems,
      {
        lineId: uid(),
        serviceId: service.id,
        serviceName: service.serviceName,
        serviceType: service.serviceType,
        bodyArea: service.bodyArea,
        employeeId: employee.id,
        employeeName: employee.name,
        price: service.price,
      },
    ]);
    setServiceId('');
    setEmployeeId('');
  }

  function handleRemoveLineItem(lineId) {
    setLineItems(lineItems.filter((item) => item.lineId !== lineId));
  }

  async function handleCreateCustomer() {
    if (!newCustName.trim()) return;
    const customer = await onCreateCustomer(newCustName.trim(), newCustPhone.trim());
    setSelectedCustomerId(customer.id);
    setShowNewCustomer(false);
    setCustomerQuery('');
    setNewCustName('');
    setNewCustPhone('');
  }

  async function handleSaveBill() {
    if (!selectedCustomer || lineItems.length === 0) return;
    const draft = {
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      customerPhone: selectedCustomer.phone,
      items: lineItems,
      discountType,
      discountValue: Number(discountValue) || 0,
      discountAmount,
      totalAmount: subtotal,
      discountedAmount,
      paidAmount: paidNum,
      remainingAmount: remaining,
      payments: paidNum > 0 ? [{ id: uid(), amount: paidNum, mode: paymentMode, paidAt: new Date().toISOString() }] : [],
    };
    const bill = await onSaveBill(draft);
    console.log("saved bill", bill);

    setSavedBill(bill);
    resetForm();
  }

  if (savedBill) {
    return <ReceiptView bill={savedBill} onNewBill={() => setSavedBill(null)} />;
  }

  if (activeCatalog.length === 0 || activeEmployees.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="A few things are missing"
        body={activeCatalog.length === 0 ? 'Add at least one active service before billing.' : 'Add at least one active staff member before billing.'}
        actionLabel={activeCatalog.length === 0 ? 'Go to Services' : 'Go to Staff'}
        onAction={() => onNavigate(activeCatalog.length === 0 ? 'catalog' : 'staff')}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 space-y-5">
        <div className="bg-white border border-stone-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-stone-900 mb-3">Customer</h3>
          {selectedCustomer ? (
            <div className="flex items-center justify-between bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
              <div>
                <p className="text-sm font-medium text-teal-900">{selectedCustomer.name}</p>
                {selectedCustomer.phone && <p className="text-xs text-teal-700">{selectedCustomer.phone}</p>}
              </div>
              <button onClick={() => setSelectedCustomerId('')} className="text-xs font-medium text-teal-700 hover:text-teal-900">
                Change
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <TextInput
                  placeholder="Search by name or phone"
                  value={customerQuery}
                  onChange={(event) => setCustomerQuery(event.target.value)}
                  className="pl-9"
                />
              </div>
              {filteredCustomers.length > 0 && (
                <div className="border border-stone-200 rounded-lg divide-y divide-stone-100 overflow-hidden">
                  {filteredCustomers.map((customer) => (
                    <button
                      key={customer.id}
                      onClick={() => {
                        setSelectedCustomerId(customer.id);
                        setCustomerQuery('');
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-stone-50 flex items-center justify-between"
                    >
                      <span className="font-medium text-stone-900">{customer.name}</span>
                      <span className="text-xs text-stone-500">{customer.phone}</span>
                    </button>
                  ))}
                </div>
              )}
              {!showNewCustomer ? (
                <button onClick={() => { setShowNewCustomer(true); setNewCustName(customerQuery); }} className="button-primary">
                  <Plus size={14} /> Add new customer
                </button>
              ) : (
                <div className="border border-stone-200 rounded-lg p-3 space-y-2">
                  <TextInput placeholder="Customer name" value={newCustName} onChange={(event) => setNewCustName(event.target.value)} />
                  <TextInput placeholder="Phone number" value={newCustPhone} onChange={(event) => setNewCustPhone(event.target.value)} />
                  <div className="flex gap-2">
                    <PrimaryButton onClick={handleCreateCustomer} disabled={!newCustName.trim()}>Save customer</PrimaryButton>
                    <SecondaryButton onClick={() => setShowNewCustomer(false)}>Cancel</SecondaryButton>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-stone-900 mb-3">Services</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <Select value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
              <option value="">Select a service</option>
              {activeCatalog.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.serviceName} · {service.serviceType} · {service.bodyArea} — {formatCurrency(service.price)}
                </option>
              ))}
            </Select>
            <Select value={employeeId} onChange={(event) => setEmployeeId(event.target.value)}>
              <option value="">Assign staff</option>
              {activeEmployees.map((employee) => (
                <option key={employee.id} value={employee.id}>{employee.name} ({employee.role})</option>
              ))}
            </Select>
          </div>
          <SecondaryButton onClick={handleAddLineItem} disabled={!serviceId || !employeeId}>
            <Plus size={15} /> Add to bill
          </SecondaryButton>

          {lineItems.length > 0 && (
            <div className="mt-4 divide-y divide-stone-100 border-t border-stone-100">
              {lineItems.map((item) => (
                <div key={item.lineId} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-stone-900">{item.serviceName}</p>
                    <p className="text-xs text-stone-500">{item.employeeName} · {item.bodyArea}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-stone-900">{formatCurrency(item.price)}</span>
                    <button onClick={() => handleRemoveLineItem(item.lineId)} className="text-stone-400 hover:text-rose-600" aria-label="Remove">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white border border-stone-200 rounded-lg p-4 space-y-4 sticky top-4">
          <h3 className="text-sm font-semibold text-stone-900">Bill summary</h3>

          <div className="flex justify-between text-sm">
            <span className="text-stone-500">Subtotal</span>
            <span className="text-stone-900">{formatCurrency(subtotal)}</span>
          </div>

          <div>
            <Label>Discount</Label>
            <div className="flex gap-2">
              <Select value={discountType} onChange={(event) => setDiscountType(event.target.value)} className="w-28">
                <option value="flat">Flat ₹</option>
                <option value="percent">Percent %</option>
              </Select>
              <TextInput type="number" min="0" placeholder="0" value={discountValue} onChange={(event) => setDiscountValue(event.target.value)} />
            </div>
          </div>

          <div className="flex justify-between text-sm font-semibold border-t border-stone-100 pt-3">
            <span className="text-stone-900">Total</span>
            <span className="text-stone-900">{formatCurrency(discountedAmount)}</span>
          </div>

          <div>
            <Label>Amount paid now</Label>
            <TextInput type="number" min="0" placeholder="0" value={paidAmount} onChange={(event) => setPaidAmount(event.target.value)} />
          </div>

          <div>
            <Label>Payment mode</Label>
            <Select value={paymentMode} onChange={(event) => setPaymentMode(event.target.value)}>
              {PAYMENT_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
            </Select>
          </div>

          {remaining > 0 && (
            <div className="flex justify-between text-sm font-medium bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <span className="text-amber-700">Balance due</span>
              <span className="text-amber-700">{formatCurrency(remaining)}</span>
            </div>
          )}
          {          console.log('selectedCustomer', selectedCustomer, 'lineItems', lineItems, 'discountType', discountType, 'discountValue', discountValue, 'discountAmount', discountAmount, 'subtotal', subtotal, 'discountedAmount', discountedAmount, 'paidNum', paidNum, 'remaining', remaining)
}
          <PrimaryButton onClick={handleSaveBill} disabled={!selectedCustomer || lineItems.length === 0} className="w-full">
            Save bill
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
