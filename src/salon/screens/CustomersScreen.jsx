import React, { useState } from 'react';
import {
  Phone,
  Search,
  UserCircle,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';

import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import TextInput from '../components/common/TextInput';
import PrimaryButton from '../components/common/PrimaryButton';
import Label from '../components/common/Label';
import { formatCurrency } from '../../utils/currencyUtils';

export default function CustomersScreen({
  customers,
  bills,
  onSave,
  onDelete,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');

  const [form, setForm] = useState({
    name: '',
    phone: '',
  });

  function openAdd() {
    setEditing(null);
    setForm({
      name: '',
      phone: '',
    });
    setModalOpen(true);
  }

  function openEdit(customer) {
    setEditing(customer);
    setForm({
      name: customer.name,
      phone: customer.phone,
    });
    setModalOpen(true);
  }

  async function handleSubmit() {
    if (!form.name.trim()) return;

    await onSave({
      id: editing
        ? editing.id
        : Date.now().toString(36) +
          Math.random().toString(36).slice(2, 8),
      name: form.name.trim(),
      phone: form.phone.trim(),
      createdAt: editing
        ? editing.createdAt
        : new Date().toISOString(),
    });

    setModalOpen(false);
  }

  const rows = customers
    .filter(
      (customer) =>
        !query.trim() ||
        customer.name
          .toLowerCase()
          .includes(query.toLowerCase()) ||
        customer.phone.includes(query)
    )
    .map((customer) => {
      const customerBills = bills.filter(
        (bill) => bill.customerId === customer.id
      );

      const spent = customerBills.reduce(
        (sum, bill) => sum + (bill.discountedAmount || 0),
        0
      );

      const due = customerBills.reduce(
        (sum, bill) => sum + (bill.remainingAmount || 0),
        0
      );

      return {
        ...customer,
        visits: customerBills.length,
        spent,
        due,
      };
    });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <TextInput
            placeholder="Search customers..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-10"
          />
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
        </div>

        <PrimaryButton onClick={openAdd}>
          <Plus size={16} />
          Add Customer
        </PrimaryButton>
      </div>

      {/* Empty Customer List */}
      {customers.length === 0 ? (
        <EmptyState
          icon={UserCircle}
          title="No customers yet"
          body="Customers are usually added while creating a bill, or you can add one here."
          actionLabel="Add Customer"
          onAction={openAdd}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={UserCircle}
          title="No matching customers"
          body="Try searching with another name or phone number."
        />
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium text-right">
                    Visits
                  </th>
                  <th className="px-4 py-3 font-medium text-right">
                    Total Spent
                  </th>
                  <th className="px-4 py-3 font-medium text-right">
                    Due Amount
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-stone-100">
                {rows.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-teal-50/40 transition-colors"
                  >
                    {/* Customer */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-teal-100 flex items-center justify-center">
                          <UserCircle
                            size={20}
                            className="text-teal-700"
                          />
                        </div>

                        <div>
                          <div className="font-medium text-stone-900">
                            {customer.name}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-4 py-3 text-stone-600">
                      {customer.phone ? (
                        <div className="inline-flex items-center gap-2">
                          <Phone size={13} />
                          {customer.phone}
                        </div>
                      ) : (
                        <span className="text-stone-400">
                          Not provided
                        </span>
                      )}
                    </td>

                    {/* Visits */}
                    <td className="px-4 py-3 text-right font-medium text-stone-700">
                      {customer.visits}
                    </td>

                    {/* Total Spent */}
                    <td className="px-4 py-3 text-right font-medium text-stone-900">
                      {formatCurrency(customer.spent)}
                    </td>

                    {/* Due */}
                    <td className="px-4 py-3 text-right">
                      {customer.due > 0 ? (
                        <span className="font-semibold text-rose-600">
                          {formatCurrency(customer.due)}
                        </span>
                      ) : (
                        <span className="text-green-600 font-medium">
                          Cleared
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex justify-end items-center gap-2">
                        <button
                          onClick={() => openEdit(customer)}
                          className="p-2 rounded-lg text-stone-500 hover:bg-teal-100 hover:text-teal-700 transition"
                          aria-label="Edit customer"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => onDelete?.(customer.id)}
                          className="p-2 rounded-lg text-stone-500 hover:bg-rose-100 hover:text-rose-700 transition"
                          aria-label="Delete customer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Customer' : 'Add Customer'}
      >
        <div className="space-y-4">
          <div>
            <Label>Name</Label>
            <TextInput
              value={form.name}
              onChange={(event) =>
                setForm({
                  ...form,
                  name: event.target.value,
                })
              }
              placeholder="e.g. Anjali Mehta"
            />
          </div>

          <div>
            <Label>Phone</Label>
            <TextInput
              value={form.phone}
              onChange={(event) =>
                setForm({
                  ...form,
                  phone: event.target.value,
                })
              }
              placeholder="e.g. 9876543210"
            />
          </div>

          <PrimaryButton
            onClick={handleSubmit}
            className="w-full"
          >
            {editing ? 'Save Changes' : 'Add Customer'}
          </PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}