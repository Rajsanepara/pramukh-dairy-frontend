import React, { useEffect, useState } from 'react';
import { fetchClients } from '../services/clientService.js';
import { fetchClientMonthlyBill } from '../services/billingService.js';
import {
  fetchPaymentStatus,
  upsertPaymentStatus
} from '../services/paymentService.js';
import { getCurrentMonthYear } from '../utils/date.js';
import { buildWhatsAppBillMessage, makeWhatsAppLink } from '../utils/whatsapp.js';
import jsPDF from 'jspdf';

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

const MonthlyBillingPage = () => {
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [bill, setBill] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loadingClients, setLoadingClients] = useState(false);
  const [loadingBill, setLoadingBill] = useState(false);

  useEffect(() => {
    const loadClients = async () => {
      setLoadingClients(true);
      try {
        const data = await fetchClients();
        setClients(data);
      } finally {
        setLoadingClients(false);
      }
    };
    loadClients();
  }, []);

  const loadBill = async (clientId, m = month, y = year) => {
    if (!clientId) return;
    setLoadingBill(true);
    try {
      const data = await fetchClientMonthlyBill({
        clientId,
        month: m,
        year: y
      });
      setBill(data);
      const pay = await fetchPaymentStatus({
        clientId,
        month: m,
        year: y
      });
      setPayment(pay);
    } finally {
      setLoadingBill(false);
    }
  };

  useEffect(() => {
    if (selectedClientId) {
      loadBill(selectedClientId);
    }
  }, [month, year, selectedClientId]);

  const handleSelectClient = (id) => {
    setSelectedClientId(id);
  };

  const handlePaymentToggle = async () => {
    if (!bill) return;
    const newStatus =
      payment?.status === 'Paid' ? 'Pending' : 'Paid';
    const payload = {
      clientId: bill.client.id,
      month,
      year,
      status: newStatus,
      totalLiters: bill.totalLiters,
      totalAmount: bill.totalAmount
    };
    const res = await upsertPaymentStatus(payload);
    setPayment(res);
  };

  const handleExportPDF = () => {
    if (!bill) return;
    const doc = new jsPDF();
    const monthName = monthNames[month - 1];
    doc.setFontSize(16);
    doc.text('Pramukh Dairy - Monthly Bill', 14, 20);
    doc.setFontSize(12);
    doc.text(`Name: ${bill.client.name}`, 14, 30);
    doc.text(`Month: ${monthName} ${year}`, 14, 36);
    doc.text(`Rate: ₹${bill.ratePerLiter} per liter`, 14, 42);

    let yPos = 52;
    doc.text('Date', 14, yPos);
    doc.text('Morning', 50, yPos);
    doc.text('Evening', 90, yPos);
    doc.text('Total', 130, yPos);
    yPos += 6;

    bill.rows.forEach((row) => {
      const d = new Date(row.date);
      const dStr = `${String(d.getDate()).padStart(2, '0')}-${String(
        d.getMonth() + 1
      ).padStart(2, '0')}`;
      doc.text(dStr, 14, yPos);
      doc.text(String(row.morning), 50, yPos);
      doc.text(String(row.evening), 90, yPos);
      doc.text(String(row.total), 130, yPos);
      yPos += 6;
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
    });

    yPos += 4;
    doc.text(`Total Milk: ${bill.totalLiters} liters`, 14, yPos);
    yPos += 6;
    doc.text(`Total Amount: ₹${bill.totalAmount}`, 14, yPos);

    doc.save(`bill-${bill.client.name}-${monthName}-${year}.pdf`);
  };

  const monthName = monthNames[month - 1];
  const yearOptions = [];
  for (let y = currentYear - 2; y <= currentYear + 1; y += 1) {
    yearOptions.push(y);
  }

  const waLink =
    bill && bill.client.phone
      ? makeWhatsAppLink(
          bill.client.phone,
          buildWhatsAppBillMessage({
            name: bill.client.name,
            monthName,
            year,
            totalLiters: bill.totalLiters,
            ratePerLiter: bill.ratePerLiter,
            totalAmount: bill.totalAmount
          })
        )
      : null;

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
            {monthNames.map((mName, idx) => (
              <option key={mName} value={idx + 1}>
                {mName}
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

      <div className="bg-white rounded-2xl p-3 shadow">
        <h2 className="font-semibold mb-2">ગ્રાહક પસંદ કરો</h2>
        {loadingClients ? (
          <div>લોડ થઇ રહ્યું છે...</div>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {clients.map((c) => (
              <button
                type="button"
                key={c._id}
                onClick={() => handleSelectClient(c._id)}
                className={`px-3 py-2 rounded-xl text-sm whitespace-nowrap ${
                  selectedClientId === c._id
                    ? 'bg-brand text-white'
                    : 'bg-slate-100'
                }`}
              >
                {c.name}
              </button>
            ))}
            {clients.length === 0 && (
              <p className="text-sm text-slate-500">
                પહેલા ગ્રાહક ઉમેરો.
              </p>
            )}
          </div>
        )}
      </div>

      {loadingBill && <div>બિલ લોડ થઇ રહ્યું છે...</div>}

      {bill && !loadingBill && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl p-3 shadow">
            <div className="flex justify-between items-center mb-2">
              <div>
                <p className="font-semibold">{bill.client.name}</p>
                {bill.client.phone && (
                  <p className="text-xs text-slate-500">
                    {bill.client.phone}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1">
                <button
                  type="button"
                  onClick={handlePaymentToggle}
                  className={`px-3 py-1 rounded-full text-xs ${
                    payment?.status === 'Paid'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {payment?.status === 'Paid' ? 'Paid' : 'Pending'}
                </button>
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="px-3 py-1 rounded-full text-xs bg-slate-200"
                >
                  PDF Download
                </button>
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 rounded-full text-xs bg-emerald-100 text-emerald-800 text-center"
                  >
                    WhatsApp દ્વારા મોકલો
                  </a>
                )}
              </div>
            </div>
            <div className="text-sm space-y-1">
              <p>
                માસ: {monthName} {year}
              </p>
              <p>દર: ₹{bill.ratePerLiter} / લીટર</p>
              <p>કુલ દૂધ: {bill.totalLiters.toFixed(1)} લીટર</p>
              <p className="font-semibold">
                કુલ બિલ: ₹{bill.totalAmount.toFixed(0)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-3 shadow max-h-[45vh] overflow-auto -mx-1">
            <table className="w-full text-xs min-w-[280px]">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b">
                  <th className="py-1 text-left">તારીખ</th>
                  <th className="py-1 text-right">સવાર</th>
                  <th className="py-1 text-right">સાંજ</th>
                  <th className="py-1 text-right">કુલ</th>
                </tr>
              </thead>
              <tbody>
                {bill.rows.map((row) => {
                  const d = new Date(row.date);
                  const dStr = `${String(d.getDate()).padStart(
                    2,
                    '0'
                  )}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                  return (
                    <tr key={row.date} className="border-b last:border-0">
                      <td className="py-1">{dStr}</td>
                      <td className="py-1 text-right">
                        {row.morning || 0}
                      </td>
                      <td className="py-1 text-right">
                        {row.evening || 0}
                      </td>
                      <td className="py-1 text-right">
                        {row.total || 0}
                      </td>
                    </tr>
                  );
                })}
                {bill.rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-2 text-center text-slate-500"
                    >
                      આ મહિને કોઇ એન્ટ્રી નથી.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyBillingPage;

