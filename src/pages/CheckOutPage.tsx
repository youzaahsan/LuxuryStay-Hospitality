import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Reservation, Invoice } from '../types';
import { LogOut, Search, CheckCircle, FileText, CreditCard, DollarSign } from 'lucide-react';

export const CheckOutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const codeQuery = searchParams.get('code') || '';

  const [searchCode, setSearchCode] = useState(codeQuery);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CREDIT_CARD' | 'CASH' | 'BANK_TRANSFER'>('CREDIT_CARD');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (codeQuery) {
      handleSearchReservation(codeQuery);
    }
  }, [codeQuery]);

  const handleSearchReservation = async (code: string) => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const resData = await api.getReservations({ code, status: 'CHECKED_IN' });
      if (resData.data && resData.data.length > 0) {
        const found = resData.data[0];
        setReservation(found);

        // Fetch active invoice for reservation
        const invData = await api.getInvoices({ reservationId: found._id });
        if (invData.data && invData.data.length > 0) {
          setInvoice(invData.data[0]);
        }
      } else {
        setErrorMsg('No active checked-in reservation found for this code');
        setReservation(null);
        setInvoice(null);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to search reservation');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCheckOut = async () => {
    if (!reservation) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.processCheckOut({
        reservationId: reservation._id,
        paymentMethod,
        notes,
      });
      setSuccessMsg(`Guest ${reservation.guest?.fullName} successfully checked out. Invoice ${res.data.invoice.invoiceNumber} paid!`);
      setReservation(null);
      setInvoice(null);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Check-out processing failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
          FRONT DESK SETTLEMENT WORKFLOW
        </span>
        <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1 flex items-center gap-3">
          <LogOut className="w-8 h-8 text-[#FF3E00]" /> GUEST CHECK-OUT &amp; SETTLEMENT
        </h1>
      </div>

      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-2">
          LOOKUP CHECKED-IN RESERVATION CODE
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchReservation(searchCode);
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            required
            placeholder="e.g. RES-948271"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            className="flex-1 p-3 border border-[#0F0F0F] text-sm font-bold bg-[#F9F9F7]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-[#FF3E00] text-white text-xs font-black uppercase tracking-widest hover:bg-[#0F0F0F] border border-[#0F0F0F]"
          >
            Find Checked-In Stay
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="p-4 bg-[#FF3E00] text-white text-xs font-black uppercase tracking-wider border border-[#0F0F0F]">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F] text-center space-y-3">
          <CheckCircle className="w-10 h-10 text-[#FF3E00] mx-auto" />
          <h3 className="text-xl font-black uppercase">{successMsg}</h3>
          <p className="text-xs font-serif italic text-[#0F0F0F]/80">
            Room status automatically transitioned to CLEANING for housekeeping inspection.
          </p>
          <button
            onClick={() => {
              setSuccessMsg(null);
              setSearchCode('');
            }}
            className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest"
          >
            Process Next Departure
          </button>
        </div>
      )}

      {reservation && !successMsg && (
        <div className="p-8 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F] space-y-6">
          <div className="flex justify-between items-start pb-4 border-b border-[#0F0F0F]">
            <div>
              <span className="text-xs font-black text-[#FF3E00] font-mono">
                {reservation.reservationCode}
              </span>
              <h2 className="text-3xl font-black uppercase">{reservation.guest?.fullName}</h2>
              <p className="text-xs font-serif italic text-[#0F0F0F]/70">
                Occupying Room {reservation.room?.roomNumber || 'N/A'} • {reservation.roomType?.name}
              </p>
            </div>
            <span className="px-3 py-1 bg-[#FF3E00] text-white text-xs font-black uppercase">
              CHECKED-IN
            </span>
          </div>

          {/* INVOICE BREAKDOWN */}
          {invoice && (
            <div className="p-6 bg-[#F9F9F7] border-2 border-[#0F0F0F]">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#0F0F0F]">
                <h4 className="text-xs font-black uppercase tracking-widest">
                  FOLIO INVOICE: #{invoice.invoiceNumber}
                </h4>
                <span className="text-xs font-black text-[#FF3E00] uppercase">
                  Status: {invoice.paymentStatus}
                </span>
              </div>

              <div className="space-y-2 mb-4 text-xs font-bold">
                {invoice.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between border-b border-dashed border-[#0F0F0F]/30 pb-1">
                    <span>{item.description}</span>
                    <span>${item.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t-2 border-[#0F0F0F] flex justify-between items-center text-lg font-black uppercase">
                <span>Total Outstanding Balance</span>
                <span className="text-[#FF3E00]">${invoice.balanceDue.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-2">
              SETTLEMENT PAYMENT METHOD
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['CREDIT_CARD', 'CASH', 'BANK_TRANSFER'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`p-3 border-2 border-[#0F0F0F] text-xs font-black uppercase tracking-wider ${
                    paymentMethod === m ? 'bg-[#0F0F0F] text-white' : 'bg-[#F9F9F7]'
                  }`}
                >
                  {m.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-4">
            <button
              type="button"
              onClick={() => setReservation(null)}
              className="px-6 py-3 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmCheckOut}
              disabled={loading}
              className="px-8 py-3 bg-[#FF3E00] text-white text-xs font-black uppercase tracking-[0.15em] hover:bg-[#0F0F0F] border border-[#0F0F0F]"
            >
              Settle Folio &amp; Check Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
