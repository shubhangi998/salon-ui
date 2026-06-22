import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import TextInput from '../components/common/TextInput';
import Label from '../components/common/Label';
import PrimaryButton from '../components/common/PrimaryButton';
import SecondaryButton from '../components/common/SecondaryButton';

// add code to support more fields like salary, phone number , joining date, isActive etc
export default function StaffScreen({ employees, onSave, onToggleActive, onDelete }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', role: '' });

  function openAdd() {
    setEditing(null);
    setForm({ name: '', role: '' });
    setModalOpen(true);
  }

  function openEdit(employee) {
    setEditing(employee);
    setForm({ name: employee.name, role: employee.role });
    setModalOpen(true);
  }

  function handleSubmit() {
    if (!form.name.trim()) return;
    onSave({
      id: editing ? editing.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      name: form.name.trim(),
      role: form.role.trim() || 'Staff',
      salary: form.salary ? parseFloat(form.salary) : 0,
      phone: form.phone || '',
      joiningDate: form.joiningDate || new Date().toISOString().split('T')[0],
      isActive: editing ? editing.isActive : true,
    });
    setModalOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <PrimaryButton onClick={openAdd}><Plus size={15} /> Add staff</PrimaryButton>
      </div>

      {employees.length === 0 ? (
        <EmptyState icon={Users} title="No staff yet" body="Add the people who perform services, so you can assign them on each bill." actionLabel="Add staff" onAction={openAdd} />
      ) : (
        <div className="bg-white border border-stone-200 rounded-lg overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">Role</th>
                <th className="px-4 py-2.5 font-medium">Salary</th>
                <th className="px-4 py-2.5 font-medium">Phone</th>
                <th className="px-4 py-2.5 font-medium">Joining Date</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {employees.map((employee) => (
                <tr key={employee.id} className="hover:bg-stone-50">
                  <td className="px-4 py-2.5 font-medium text-stone-900">{employee.name}</td>
                  <td className="px-4 py-2.5 text-stone-600">{employee.role}</td>
                  <td className="px-4 py-2.5 text-stone-600">{employee.salary ? `₹${employee.salary}` : '—'}</td>
                  <td className="px-4 py-2.5 text-stone-600">{employee.phone || '—'}</td>
                  <td className="px-4 py-2.5 text-stone-600">{employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-2.5">
                    <button onClick={() => onToggleActive(employee.id)} className={`text-xs font-medium px-2 py-0.5 rounded-full border ${employee.isActive !== false ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-stone-100 text-stone-500 border-stone-200'}`}>
                      {employee.isActive !== false ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(employee)} className="text-stone-400 hover:text-teal-700" aria-label="Edit"><Pencil size={15} /></button>
                      <button onClick={() => onDelete(employee.id)} className="text-stone-400 hover:text-rose-600" aria-label="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit staff member' : 'Add staff member'}>
        <div className="space-y-3">
          <div>
            <Label>Name</Label>
            <TextInput value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Priya Sharma" />
          </div>
          <div>
            <Label>Role</Label>
            <TextInput value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} placeholder="e.g. Stylist" />
          </div>
          <div>
            <Label>Salary</Label>
            <TextInput value={form.salary} onChange={(event) => setForm({ ...form, salary: event.target.value })} placeholder="e.g. 50000" />
          </div>
          <div>
            <Label>Phone</Label>
            <TextInput value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="e.g. 9876543210" />
          </div>
          <div>
            <Label>Joining Date</Label>
            <TextInput type="date" value={form.joiningDate} onChange={(event) => setForm({ ...form, joiningDate: event.target.value })} />
          </div>
          <PrimaryButton onClick={handleSubmit} className="w-full">{editing ? 'Save changes' : 'Add staff member'}</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}
