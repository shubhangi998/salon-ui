import React, { useState, useEffect } from 'react';
import { Search, Receipt } from 'lucide-react';
import Modal from '../components/common/Modal';
import TextInput from '../components/common/TextInput';
import Select from '../components/common/Select';
import PrimaryButton from '../components/common/PrimaryButton';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';
import { PAYMENT_MODES } from '../../constants/appData';
import { formatCurrency } from '../../utils/currencyUtils';
import { formatDate } from '../../utils/dateUtils';
import { formatDateTime } from '../../utils/dateUtils';
import billItemService from '../../services/billItemService';
import paymentService from '../../services/paymentService';

function BillDetail({ bill, onAddPayment, onClose }) {
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('Cash');

  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    async function loadItemsAndPayments() {
      try {
        const [itemsData, paymentsData] = await Promise.all([
          billItemService.getAllByBillId(bill.id),
          paymentService.getAllByBillId(bill.id)
        ]);
        setItems(itemsData);
        setPayments(paymentsData);
      } catch (err) {
        console.error(err);
      }
    }

    loadItemsAndPayments();
  }, [bill.id]);

  const handleRecord = async () => {
    const paymentAmount = Math.min(Number(amount) || 0, bill.remainingAmount);
    if (paymentAmount <= 0) return;
    try {
      const paymentRequest = {
        billId: bill.id,
        amount: paymentAmount,
        mode: mode
      };

      const createdPayment = await paymentService.create(paymentRequest);
    } catch (err) {
      console.error(err);
    }
    onAddPayment(bill.id, paymentAmount, mode);
    setAmount('');
  }

  return (
    <Modal open onClose={onClose} title={bill.billNumber} wide>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-stone-900">{bill.customerName}</p>
            <p className="text-xs text-stone-500">{formatDateTime(bill.createdAt)}</p>
          </div>
          <StatusBadge status={bill.status} />
        </div>

        <div className="border border-stone-200 rounded-lg divide-y divide-stone-100">
          {items.map((item) => (
            <div key={item.lineId} className="flex items-center justify-between px-3 py-2 text-sm">
              <div>
                <p className="text-stone-900">{item.serviceName}</p>
                <p className="text-xs text-stone-500">{item.employeeName} · {item.bodyArea}</p>
              </div>
              <span className="text-stone-900">{formatCurrency(item.price)}</span>
            </div>
          ))}
        </div>

        <div className="text-sm space-y-1.5">
          <div className="flex justify-between"><span className="text-stone-500">Subtotal</span><span>{formatCurrency(bill.totalAmount)}</span></div>
          {bill.discountAmount > 0 && <div className="flex justify-between"><span className="text-stone-500">Discount</span><span>− {formatCurrency(bill.discountAmount)}</span></div>}
          <div className="flex justify-between font-semibold"><span>Total</span><span>{formatCurrency(bill.discountedAmount)}</span></div>
          <div className="flex justify-between"><span className="text-stone-500">Paid</span><span>{formatCurrency(bill.paidAmount)}</span></div>
          {bill.remainingAmount > 0 && <div className="flex justify-between font-medium text-rose-600"><span>Balance</span><span>{formatCurrency(bill.remainingAmount)}</span></div>}
        </div>

        {payments.length > 0 && (
          <div>
            <p className="text-xs font-medium text-stone-500 mb-1.5">Payment history</p>
            <div className="space-y-1">
              {payments.map((payment) => (
                <div key={payment.id} className="flex justify-between text-xs text-stone-600">
                  <span>{formatDateTime(payment.paidAt)} · {payment.mode}</span>
                  <span>{formatCurrency(payment.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {bill.remainingAmount > 0 && (
          <div className="border-t border-stone-200 pt-3">
            <p className="text-xs font-medium text-stone-600 mb-2">Record a payment</p>
            <div className="flex gap-2">
              <TextInput type="number" min="0" placeholder="Amount" value={amount} onChange={(event) => setAmount(event.target.value)} />
              <Select value={mode} onChange={(event) => setMode(event.target.value)} className="w-28">
                {PAYMENT_MODES.map((paymentMode) => <option key={paymentMode} value={paymentMode}>{paymentMode}</option>)}
              </Select>
              <PrimaryButton onClick={handleRecord} disabled={!amount}>Record</PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function BillsList({ bills, onAddPayment, onNavigate }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activeBillId, setActiveBillId] = useState(null);

  const filteredBills = bills
    .filter((bill) => statusFilter === 'ALL' || bill.status === statusFilter)
    .filter((bill) => !query.trim() || bill.customerName.toLowerCase().includes(query.toLowerCase()) || bill.billNumber.toLowerCase().includes(query.toLowerCase()))
    .slice()
    .reverse();

  const activeBill = bills.find((bill) => bill.id === activeBillId);

  if (bills.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No bills yet"
        body="Bills you create will show up here."
        actionLabel="Create a bill"
        onAction={() => onNavigate('newbill')}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="relative max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <TextInput placeholder="Search customer or bill no." value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-1.5">
          {['ALL', 'UNPAID', 'PARTIAL', 'PAID'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border ${statusFilter === status ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-stone-600 border-stone-300 hover:bg-stone-50'}`}
            >
              {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
              <th className="px-4 py-2.5 font-medium">Bill</th>
              <th className="px-4 py-2.5 font-medium">Customer</th>
              <th className="px-4 py-2.5 font-medium">Date</th>
              <th className="px-4 py-2.5 font-medium text-right">Total</th>
              <th className="px-4 py-2.5 font-medium text-right">Due</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredBills.map((bill) => (
              <tr key={bill.id} className="hover:bg-stone-50">
                <td className="px-4 py-2.5 font-medium text-stone-900">{bill.billNumber}</td>
                <td className="px-4 py-2.5 text-stone-700">{bill.customerName}</td>
                <td className="px-4 py-2.5 text-stone-500">{formatDate(bill.createdAt)}</td>
                <td className="px-4 py-2.5 text-right text-stone-900">{formatCurrency(bill.discountedAmount)}</td>
                <td className="px-4 py-2.5 text-right">{bill.remainingAmount > 0 ? <span className="text-rose-600 font-medium">{formatCurrency(bill.remainingAmount)}</span> : <span className="text-stone-400">—</span>}</td>
                <td className="px-4 py-2.5"><StatusBadge status={bill.status} /></td>
                <td className="px-4 py-2.5 text-right">
                  <button onClick={() => setActiveBillId(bill.id)} className="text-xs font-medium text-teal-700 hover:text-teal-900">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredBills.length === 0 && <p className="text-center text-sm text-stone-500 py-8">No bills match your filters.</p>}
      </div>

      {activeBill && <BillDetail bill={activeBill} onAddPayment={onAddPayment} onClose={() => setActiveBillId(null)} />}
    </div>
  );
}
