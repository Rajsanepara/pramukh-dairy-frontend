import React, { useEffect, useState } from 'react';
import {
  createClient,
  deleteClient,
  fetchClients,
  toggleClientActive,
  updateClient
} from '../services/clientService.js';

const emptyForm = {
  name: '',
  phone: '',
  startDate: '',
  ratePerLiter: 80
};

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchClients();
      setClients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (!form.name || !form.startDate) {
        setError('નામ અને શરૂની તારીખ જરૂરી છે');
        return;
      }
      if (editingId) {
        await updateClient(editingId, form);
      } else {
        await createClient(form);
      }
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'ભૂલ થઇ છે');
    }
  };

  const startEdit = (c) => {
    setEditingId(c._id);
    setForm({
      name: c.name || '',
      phone: c.phone || '',
      startDate: c.startDate ? c.startDate.slice(0, 10) : '',
      ratePerLiter: c.ratePerLiter || 80
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('ખરી ખરા કાઢી નાંખવું છે?')) return;
    await deleteClient(id);
    await load();
  };

  const handleToggleActive = async (id) => {
    await toggleClientActive(id);
    await load();
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-3 shadow space-y-2"
      >
        <h2 className="font-semibold mb-1">
          {editingId ? 'ગ્રાહક સુધારો' : 'નવો ગ્રાહક ઉમેરો'}
        </h2>
        {error && (
          <div className="text-sm text-red-600 bg-red-50 rounded px-3 py-1">
            {error}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="નામ"
            className="flex-1 min-w-0 rounded-xl border px-3 py-2 text-sm"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            type="tel"
            placeholder="મોબાઇલ"
            className="w-full sm:w-32 rounded-xl border px-3 py-2 text-sm"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className={editingId ? 'flex-1 min-w-0' : 'w-full'}>
            <label className="block text-xs mb-1">શરૂઆત તારીખ</label>
            <input
              type="date"
              className="w-full rounded-xl border px-3 py-2 text-sm"
              value={form.startDate}
              onChange={(e) =>
                setForm({ ...form, startDate: e.target.value })
              }
            />
          </div>
          {editingId && (
            <div className="w-full sm:w-28">
              <label className="block text-xs mb-1">દર (₹)</label>
              <input
                type="number"
                className="w-full rounded-xl border px-3 py-2 text-sm"
                value={form.ratePerLiter}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ratePerLiter: Number(e.target.value || 0)
                  })
                }
              />
            </div>
          )}
        </div>
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            className="flex-1 bg-brand text-white rounded-xl py-2 text-sm font-semibold"
          >
            {editingId ? 'સુધારો' : 'ઉમેરો'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="w-24 bg-slate-200 text-slate-800 rounded-xl py-2 text-sm"
            >
              રદ
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-2xl p-3 shadow">
        <h2 className="font-semibold mb-2">બધા ગ્રાહક</h2>
        {loading ? (
          <div>લોડ થઇ રહ્યું છે...</div>
        ) : (
          <div className="space-y-2 max-h-[55vh] overflow-y-auto overflow-x-hidden">
            {clients.map((c) => (
              <div
                key={c._id}
                className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border rounded-xl px-3 py-2 min-w-0 ${
                  c.isActive ? '' : 'opacity-60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{c.name}</p>
                  {c.phone && (
                    <p className="text-xs text-slate-500 truncate">{c.phone}</p>
                  )}
                  <p className="text-xs text-slate-500">
                    શરૂ: {c.startDate?.slice(0, 10)} | દર: ₹
                    {c.ratePerLiter || 80}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1 sm:flex-col sm:items-end">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(c._id)}
                    className={`px-3 py-1 rounded-full text-xs ${
                      c.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {c.isActive ? 'એક્ટિવ' : 'બંધ'}
                  </button>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      className="px-3 py-1 rounded-full text-xs bg-slate-200"
                    >
                      સુધારો
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c._id)}
                      className="px-3 py-1 rounded-full text-xs bg-red-100 text-red-700"
                    >
                      કાઢો
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {clients.length === 0 && (
              <p className="text-sm text-slate-500">હજી કોઈ ગ્રાહક નથી.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientsPage;

