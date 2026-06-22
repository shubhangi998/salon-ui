import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import TextInput from '../components/common/TextInput';
import PrimaryButton from '../components/common/PrimaryButton';
import SecondaryButton from '../components/common/SecondaryButton';
import Label from '../components/common/Label';
import { BODY_AREAS, SERVICE_NAMES, SERVICE_TYPES } from '../../constants/appData';

export default function CatalogScreen({ catalog, onSave, onToggleActive, onDelete }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ serviceName: '', serviceType: '', bodyArea: '', price: '' });

  function openAdd() {
    setEditing(null);
    setForm({ serviceName: '', serviceType: '', bodyArea: '', price: '' });
    setModalOpen(true);
  }

  function openEdit(service) {
    setEditing(service);
    setForm({ serviceName: service.serviceName, serviceType: service.serviceType, bodyArea: service.bodyArea, price: String(service.price) });
    setModalOpen(true);
  }

  function handleSubmit() {
    if (!form.serviceName.trim() || !form.serviceType.trim() || !form.bodyArea.trim() || !form.price) return;
    onSave({
      id: editing ? editing.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      serviceName: form.serviceName.trim(),
      serviceType: form.serviceType.trim(),
      bodyArea: form.bodyArea.trim(),
      price: Number(form.price),
      isActive: editing ? editing.isActive : true,
    });
    setModalOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <PrimaryButton onClick={openAdd}><Plus size={15} /> Add service</PrimaryButton>
      </div>

      {catalog.length === 0 ? (
        <EmptyState icon={Plus} title="No services yet" body="Add the services your salon offers, with their fixed price." actionLabel="Add service" onAction={openAdd} />
      ) : (
        <div className="bg-white border border-stone-200 rounded-lg overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                <th className="px-4 py-2.5 font-medium">Service</th>
                <th className="px-4 py-2.5 font-medium">Type</th>
                <th className="px-4 py-2.5 font-medium">Body area</th>
                <th className="px-4 py-2.5 font-medium text-right">Price</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {catalog.map((service) => (
                <tr key={service.id} className="hover:bg-stone-50">
                  <td className="px-4 py-2.5 font-medium text-stone-900">{service.serviceName}</td>
                  <td className="px-4 py-2.5 text-stone-600">{service.serviceType}</td>
                  <td className="px-4 py-2.5 text-stone-600">{service.bodyArea}</td>
                  <td className="px-4 py-2.5 text-right text-stone-900">₹{service.price}</td>
                  <td className="px-4 py-2.5">
                    <button onClick={() => onToggleActive(service.id)} className={`text-xs font-medium px-2 py-0.5 rounded-full border ${service.isActive !== false ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-stone-100 text-stone-500 border-stone-200'}`}>
                      {service.isActive !== false ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(service)} className="text-stone-400 hover:text-teal-700" aria-label="Edit"><Pencil size={15} /></button>
                      <button onClick={() => onDelete(service.id)} className="text-stone-400 hover:text-rose-600" aria-label="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit service' : 'Add service'}>
        <div className="space-y-3">
          <div>
            <Label>Service name</Label>
            <TextInput list="service-names" value={form.serviceName} onChange={(event) => setForm({ ...form, serviceName: event.target.value })} placeholder="e.g. Facial" />
            <datalist id="service-names">{SERVICE_NAMES.map((name) => <option key={name} value={name} />)}</datalist>
             </div>
          <div>
            <Label>Service type</Label>
            <TextInput list="service-types" value={form.serviceType} onChange={(event) => setForm({ ...form, serviceType: event.target.value })} placeholder="e.g. Gold" />
            <datalist id="service-types">{SERVICE_TYPES.map((type) => <option key={type} value={type} />)}</datalist>
          </div>
          <div>
            <Label>Body area</Label>
            <TextInput list="body-areas" value={form.bodyArea} onChange={(event) => setForm({ ...form, bodyArea: event.target.value })} placeholder="e.g. Face" />
            <datalist id="body-areas">{BODY_AREAS.map((area) => <option key={area} value={area} />)}</datalist>
          </div>
          <div>
            <Label>Price (₹)</Label>
            <TextInput type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="0" />
          </div>
          <PrimaryButton onClick={handleSubmit} className="w-full">{editing ? 'Save changes' : 'Add service'}</PrimaryButton>
        </div>
      </Modal>
    </div>
  );
}
