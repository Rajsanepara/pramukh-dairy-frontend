import React, { useEffect, useState } from 'react';
import { fetchMonthlySummary } from '../services/analyticsService.js';
import { getCurrentMonthYear } from '../utils/date.js';

const AnalyticsPage = () => {
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchMonthlySummary({ month, year });
      setSummary(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [month, year]);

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

  const yearOptions = [];
  for (let y = currentYear - 2; y <= currentYear + 1; y += 1) {
    yearOptions.push(y);
  }

  return (
    <div className="space-y-3 max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl p-3 shadow flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="flex-1">
          <label className="block text-xs mb-1">મહિનો</label>
          <select
            className="w-full border rounded-xl px-3 py-1.5 text-sm"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {monthNames.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-24">
          <label className="block text-xs mb-1">વર્ષ</label>
          <select
            className="w-full border rounded-xl px-2 py-1.5 text-sm"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow">
        {loading && <div>લોડ થઇ રહ્યું છે...</div>}
        {summary && !loading && (
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-700">આહેવાલ</h3>
            <div>
              <p className="text-xs text-slate-600 mb-2">
                દરરોજ સરેરાશ દૂધ ({summary.daysCount} દિવસ)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                <div className="bg-emerald-50 rounded-xl p-2 text-center">
                  <p className="text-xs text-emerald-700">સવાર સરેરાશ</p>
                  <p className="font-bold">
                    {summary.avgMorningPerDay?.toFixed(1) || '0'} લીટર
                  </p>
                </div>
                <div className="bg-sky-50 rounded-xl p-2 text-center">
                  <p className="text-xs text-sky-700">સાંજ સરેરાશ</p>
                  <p className="font-bold">
                    {summary.avgEveningPerDay?.toFixed(1) || '0'} લીટર
                  </p>
                </div>
                <div className="bg-amber-50 rounded-xl p-2 text-center">
                  <p className="text-xs text-amber-700">કુલ સરેરાશ</p>
                  <p className="font-bold">
                    {summary.avgTotalPerDay?.toFixed(1) || '0'} લીટર
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-green-100 rounded-xl p-4 border-2 border-green-200">
              <p className="text-xs text-green-800 mb-1">
                મહિનાની કુલ આવક (દર ₹{summary.pricePerLiter}/લિટર)
              </p>
              <p className="text-2xl font-bold text-green-900">
                ₹{summary.totalRevenue.toFixed(0)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;

