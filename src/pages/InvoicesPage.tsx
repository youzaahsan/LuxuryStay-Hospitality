import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Invoice } from '../types';
import { Modal } from '../components/Modal';
import { FileText, DollarSign, CreditCard, Printer } from 'lucide-react';

export const InvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.getInvoices();
      setInvoices(res.data);
    } catch (err) {
      console.error('Error fetching invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleProcessPayment = async (inv: Invoice) => {
    try {
      await api.addPayment({
        invoiceId: inv._id,
        amount: inv.balanceDue,
        paymentMethod: 'CREDIT_CARD',
      });
      fetchInvoices();
      if (selectedInvoice && selectedInvoice._id === inv._id) {
        setSelectedInvoice(null);
      }
    } catch (err) {
      alert('Failed to record payment');
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
          FINANCIAL FOLIOS &amp; BILLING
        </span>
        <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
          GUEST INVOICE DIRECTORY
        </h1>
      </div>

      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#0F0F0F] bg-[#F9F9F7] font-black uppercase tracking-wider">
                <th className="p-3">Invoice #</th>
                <th className="p-3">Guest Name</th>
                <th className="p-3">Total Amount</th>
                <th className="p-3">Amount Paid</th>
                <th className="p-3">Balance Due</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id} className="border-b border-[#0F0F0F]/20 hover:bg-[#F9F9F7]">
                  <td className="p-3 font-mono font-black text-[#FF3E00]">{inv.invoiceNumber}</td>
                  <td className="p-3 font-extrabold uppercase">{inv.guest?.fullName}</td>
                  <td className="p-3 font-mono font-bold">${inv.totalAmount.toFixed(2)}</td>
                  <td className="p-3 font-mono font-bold text-emerald-700">${inv.paidAmount.toFixed(2)}</td>
                  <td className="p-3 font-mono font-black text-[#FF3E00]">${inv.balanceDue.toFixed(2)}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 text-[9px] font-black uppercase border border-[#0F0F0F] ${
                        inv.paymentStatus === 'PAID'
                          ? 'bg-emerald-800 text-white'
                          : inv.paymentStatus === 'PARTIAL'
                          ? 'bg-[#FF3E00] text-white'
                          : 'bg-[#0F0F0F] text-white'
                      }`}
                    >
                      {inv.paymentStatus}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="px-2.5 py-1 bg-[#0F0F0F] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#FF3E00]"
                    >
                      View Folio
                    </button>
                    {inv.paymentStatus !== 'PAID' && (
                      <button
                        onClick={() => handleProcessPayment(inv)}
                        className="px-2.5 py-1 bg-[#FF3E00] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#0F0F0F]"
                      >
                        Settle Payment
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* INVOICE FOLIO MODAL */}
      <Modal
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        title={`FOLIO INVOICE: ${selectedInvoice?.invoiceNumber}`}
        subtitle={`Guest: ${selectedInvoice?.guest?.fullName}`}
      >
        {selectedInvoice && (
          <div className="space-y-6">
            <div className="p-4 bg-[#F9F9F7] border border-[#0F0F0F] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-[#0F0F0F]/70">Invoice ID:</span>
                <span className="font-mono font-black">{selectedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-[#0F0F0F]/70">Issue Date:</span>
                <span className="font-mono">{selectedInvoice.issueDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-[#0F0F0F]/70">Payment Status:</span>
                <span className="font-black text-[#FF3E00]">{selectedInvoice.paymentStatus}</span>
              </div>
            </div>

            <div className="border border-[#0F0F0F] p-4 bg-[#FFFFFF]">
              <h4 className="text-xs font-black uppercase tracking-widest mb-3 pb-1 border-b border-[#0F0F0F]">
                Line Items Breakdown
              </h4>
              <div className="space-y-2 text-xs">
                {selectedInvoice.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between border-b border-dashed border-[#0F0F0F]/30 pb-1">
                    <span>{item.description} (x{item.quantity})</span>
                    <span className="font-mono font-bold">${item.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="pt-3 mt-3 border-t-2 border-[#0F0F0F] flex justify-between text-sm font-black uppercase">
                <span>Total Charges</span>
                <span className="text-[#FF3E00]">${selectedInvoice.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-6 py-2 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
