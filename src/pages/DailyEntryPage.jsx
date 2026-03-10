import React, { useEffect, useMemo, useState } from 'react';
import {
  fetchDailyMilk,
  upsertMilkEntry,
  fetchClientMonthlyMilk
} from '../services/milkService.js';
import { addDays, formatDateInput, getCurrentMonthYear } from '../utils/date.js';
import { fetchClients } from '../services/clientService.js';
import MilkValueButton from '../components/MilkValueButton.jsx';

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const DailyEntryPage = () => {
  const [date, setDate] = useState(formatDateInput(new Date()));
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [mode, setMode] = useState('date'); // 'date' | 'client'

  const [clients, setClients] = useState([]);
  const [clientsLoading, setClientsLoading] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');

  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
  const [clientMonth, setClientMonth] = useState(currentMonth);
  const [clientYear, setClientYear] = useState(currentYear);
  const [monthlyData, setMonthlyData] = useState(null);
  const [monthlyLoading, setMonthlyLoading] = useState(false);

  const loadDaily = async (targetDate) => {
    setLoading(true);
    try {
      const data = await fetchDailyMilk(targetDate);
      setItems(
        data.items.map((i) => ({
          ...i,
          morning: i.morning ?? 0,
          evening: i.evening ?? 0
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'date') {
      loadDaily(date);
    }
  }, [date, mode]);

  useEffect(() => {
    const loadClients = async () => {
      setClientsLoading(true);
      try {
        const data = await fetchClients();
        setClients(data);
      } finally {
        setClientsLoading(false);
      }
    };
    loadClients();
  }, []);

  const loadMonthlyForClient = async (clientId, month, year) => {
    if (!clientId) return;
    setMonthlyLoading(true);
    try {
      const data = await fetchClientMonthlyMilk({ clientId, month, year });
      setMonthlyData({
        ...data,
        days: data.days.map((d) => ({
          ...d,
          morning: d.morning ?? 0,
          evening: d.evening ?? 0
        }))
      });
    } finally {
      setMonthlyLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'client' && selectedClientId) {
      loadMonthlyForClient(selectedClientId, clientMonth, clientYear);
    }
  }, [mode, selectedClientId, clientMonth, clientYear]);

  const handleChangeValue = async (clientId, session, newValue) => {
    setItems((prev) =>
      prev.map((it) =>
        it.clientId === clientId ? { ...it, [session]: newValue } : it
      )
    );
    try {
      await upsertMilkEntry({ clientId, date, session, value: newValue });
    } catch (err) {
      console.error(err);
    }
  };

  const handleMonthlyValueChange = async (targetDate, session, newValue) => {
    if (!monthlyData) return;
    setMonthlyData((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.date === targetDate ? { ...d, [session]: newValue } : d
      )
    }));
    try {
      await upsertMilkEntry({
        clientId: monthlyData.client.id,
        date: targetDate,
        session,
        value: newValue
      });
    } catch (err) {
      console.error(err);
    }
  };

  const totals = useMemo(() => {
    const morning = items.reduce((sum, i) => sum + (i.morning || 0), 0);
    const evening = items.reduce((sum, i) => sum + (i.evening || 0), 0);
    return {
      morning,
      evening,
      total: morning + evening
    };
  }, [items]);

  const yearOptions = [];
  for (let y = currentYear - 2; y <= currentYear + 1; y += 1) {
    yearOptions.push(y);
  }

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl px-3 py-2 shadow-sm flex flex-col gap-2">
        <div className="flex justify-center gap-2 text-xs">
          <button
            type="button"
            className={`px-3 py-1 rounded-full border ${
              mode === 'date'
                ? 'bg-brand text-white border-brand'
                : 'bg-slate-100'
            }`}
            onClick={() => setMode('date')}
          >
            તારીખ મુજબ (દૈનિક)
          </button>
          <button
            type="button"
            className={`px-3 py-1 rounded-full border ${
              mode === 'client'
                ? 'bg-brand text-white border-brand'
                : 'bg-slate-100'
            }`}
            onClick={() => setMode('client')}
          >
            ગ્રાહક મુજબ (માહિતી)
          </button>
        </div>

        {mode === 'date' && (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              className="text-2xl px-3 py-2 -m-2 touch-manipulation"
              onClick={() => setDate((d) => addDays(d, -1))}
            >
              ‹
            </button>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex-1 min-w-0 border rounded-xl px-3 py-2 text-base"
            />
            <button
              type="button"
              className="text-2xl px-3 py-2 -m-2 touch-manipulation"
              onClick={() => setDate((d) => addDays(d, 1))}
            >
              ›
            </button>
          </div>
        )}

        {mode === 'client' && (
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <label className="block text-xs mb-1">ગ્રાહક</label>
                <select
                  className="w-full border rounded-xl px-3 py-1.5 text-sm"
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                >
                  <option value="">પસંદ કરો</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <div>
                  <label className="block text-xs mb-1">મહિનો</label>
                  <select
                    className="w-full border rounded-xl px-2 py-1.5 text-sm"
                    value={clientMonth}
                    onChange={(e) => setClientMonth(Number(e.target.value))}
                  >
                    {monthNames.map((mName, idx) => (
                      <option key={mName} value={idx + 1}>
                        {mName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1">વર્ષ</label>
                  <select
                    className="w-full border rounded-xl px-2 py-1.5 text-sm"
                    value={clientYear}
                    onChange={(e) => setClientYear(Number(e.target.value))}
                  >
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            {clientsLoading && (
              <div className="text-xs text-slate-500">ગ્રાહકો લોડ થઇ રહ્યા છે...</div>
            )}
          </div>
        )}
      </div>

      {mode === 'date' && (
        <>
          {loading ? (
            <div className="text-center mt-4">લોડ થઇ રહ્યું છે...</div>
          ) : (
            <div className="space-y-2">
              {items.map((client) => (
                <div
                  key={client.clientId}
                  className={`flex items-center justify-between gap-2 bg-white rounded-2xl px-3 py-2 shadow-sm min-w-0 ${
                    client.isActive ? '' : 'opacity-60'
                  }`}
                >
                  <div className="flex-1 min-w-0 mr-1">
                    <p className="font-semibold text-sm sm:text-base truncate">
                      {client.name}
                    </p>
                    {client.phone && (
                      <p className="text-xs text-slate-500 truncate">
                        {client.phone}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <div className="flex flex-col items-center text-xs">
                      <span className="mb-0.5">સવાર</span>
                      <MilkValueButton
                        value={client.morning}
                        onChange={(v) =>
                          handleChangeValue(client.clientId, 'morning', v)
                        }
                      />
                    </div>
                    <div className="flex flex-col items-center text-xs">
                      <span className="mb-0.5">સાંજ</span>
                      <MilkValueButton
                        value={client.evening}
                        onChange={(v) =>
                          handleChangeValue(client.clientId, 'evening', v)
                        }
                      />
                    </div>
                    <div className="flex flex-col items-center text-xs w-12 sm:w-14">
                      <span className="mb-0.5">કુલ</span>
                      <div className="w-full min-w-[2.5rem] h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-300 font-semibold text-sm">
                        {(client.morning || 0) + (client.evening || 0)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 bg-white rounded-2xl px-4 py-3 shadow flex flex-wrap justify-between gap-3 text-sm">
            <div className="flex-1 min-w-[5rem]">
              <p className="font-semibold">સવાર કુલ</p>
              <p>{totals.morning.toFixed(1)} લીટર</p>
            </div>
            <div className="flex-1 min-w-[5rem]">
              <p className="font-semibold">સાંજ કુલ</p>
              <p>{totals.evening.toFixed(1)} લીટર</p>
            </div>
            <div className="flex-1 min-w-[5rem]">
              <p className="font-semibold">આજનો કુલ</p>
              <p>{totals.total.toFixed(1)} લીટર</p>
            </div>
          </div>
        </>
      )}

      {mode === 'client' && (
        <div className="bg-white rounded-2xl p-3 shadow max-h-[60vh] overflow-auto">
          {monthlyLoading && (
            <div className="text-center text-sm">મહિનો લોડ થઇ રહ્યો છે...</div>
          )}
          {!monthlyLoading && monthlyData && (
            <table className="w-full text-xs min-w-[320px]">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b">
                  <th className="py-1 text-left">તારીખ</th>
                  <th className="py-1 text-right">સવાર</th>
                  <th className="py-1 text-right">સાંજ</th>
                  <th className="py-1 text-right">કુલ</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.days.map((day) => (
                  <tr key={day.date} className="border-b last:border-0">
                    <td className="py-1">{day.day}</td>
                    <td className="py-1 text-right">
                      <MilkValueButton
                        value={day.morning}
                        onChange={(v) =>
                          handleMonthlyValueChange(day.date, 'morning', v)
                        }
                      />
                    </td>
                    <td className="py-1 text-right">
                      <MilkValueButton
                        value={day.evening}
                        onChange={(v) =>
                          handleMonthlyValueChange(day.date, 'evening', v)
                        }
                      />
                    </td>
                    <td className="py-1 text-right">
                      {(day.morning || 0) + (day.evening || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!monthlyLoading && !monthlyData && selectedClientId && (
            <div className="text-center text-sm text-slate-500">
              આ મહિને કોઇ એન્ટ્રી નથી.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DailyEntryPage;

