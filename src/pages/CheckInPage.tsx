import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Reservation, Room } from '../types';
import { LogIn, Search, CheckCircle, BedDouble, UserCheck, Shield } from 'lucide-react';

export const CheckInPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const codeQuery = searchParams.get('code') || '';
  const [searchCode, setSearchCode] = useState(codeQuery);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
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
      const resData = await api.getReservations({ code });
      if (resData.data && resData.data.length > 0) {
        const foundRes = resData.data[0];
        setReservation(foundRes);

        // Fetch available rooms matching room type
        const rmData = await api.getRooms({
          status: 'AVAILABLE',
          isClean: 'true',
          roomTypeId: foundRes.roomType?._id,
        });
        setAvailableRooms(rmData.data);
        if (rmData.data.length > 0) {
          setSelectedRoomId(rmData.data[0]._id);
        }
      } else {
        setErrorMsg('Reservation code not found or invalid');
        setReservation(null);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to search reservation');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCheckIn = async () => {
    if (!reservation) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.processCheckIn(reservation._id, selectedRoomId || undefined);
      setSuccessMsg(`Guest ${res.data.reservation.guest?.fullName} checked in into Room ${res.data.room.roomNumber}!`);
      setReservation(null);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Check-in processing failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
          FRONT DESK EXPRESS WORKFLOW
        </span>
        <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1 flex items-center gap-3">
          <LogIn className="w-8 h-8 text-[#FF3E00]" /> GUEST CHECK-IN
        </h1>
      </div>

      {/* SEARCH RESERVATION BAR */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-2">
          LOOKUP RESERVATION CODE OR GUEST NAME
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
            className="px-8 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00] border border-[#0F0F0F]"
          >
            Search Code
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
            Room key dispatches and guest welcome package activated.
          </p>
          <button
            onClick={() => {
              setSuccessMsg(null);
              setSearchCode('');
            }}
            className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest"
          >
            Process Next Arrival
          </button>
        </div>
      )}

      {/* RESERVATION VERIFICATION CARD */}
      {reservation && !successMsg && (
        <div className="p-8 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F] space-y-6">
          <div className="flex justify-between items-start pb-4 border-b border-[#0F0F0F]">
            <div>
              <span className="text-xs font-black text-[#FF3E00] font-mono">
                {reservation.reservationCode}
              </span>
              <h2 className="text-3xl font-black uppercase">{reservation.guest?.fullName}</h2>
              <p className="text-xs font-serif italic text-[#0F0F0F]/70">
                Email: {reservation.guest?.email} • Phone: {reservation.guest?.phone}
              </p>
            </div>
            <span className="px-3 py-1 bg-[#0F0F0F] text-white text-xs font-black uppercase">
              {reservation.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#F9F9F7] border border-[#0F0F0F]">
            <div>
              <span className="text-[9px] font-black uppercase text-[#0F0F0F]/60 block">SUITE CATEGORY</span>
              <span className="text-xs font-black uppercase">{reservation.roomType?.name}</span>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase text-[#0F0F0F]/60 block">CHECK-IN</span>
              <span className="text-xs font-mono font-bold">{reservation.checkInDate}</span>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase text-[#0F0F0F]/60 block">CHECK-OUT</span>
              <span className="text-xs font-mono font-bold">{reservation.checkOutDate}</span>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase text-[#0F0F0F]/60 block">ESTIMATED TOTAL</span>
              <span className="text-xs font-black text-[#FF3E00]">${reservation.totalAmount}</span>
            </div>
          </div>

          {/* ROOM SELECTION */}
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-2">
              ASSIGN AVAILABLE &amp; CLEANED ROOM
            </label>
            {availableRooms.length === 0 ? (
              <div className="p-4 bg-[#FF3E00] text-white text-xs font-bold uppercase">
                Warning: No inspected clean rooms available in {reservation.roomType?.name}. Please assign manually or clean a room first.
              </div>
            ) : (
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full p-3 border-2 border-[#0F0F0F] text-sm font-black bg-[#F9F9F7]"
              >
                {availableRooms.map((rm) => (
                  <option key={rm._id} value={rm._id}>
                    Room {rm.roomNumber} (Floor {rm.floor}) - {rm.roomType?.name || 'Suite'}
                  </option>
                ))}
              </select>
            )}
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
              onClick={handleConfirmCheckIn}
              disabled={loading}
              className="px-8 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.15em] hover:bg-[#FF3E00] border border-[#0F0F0F]"
            >
              Confirm Express Check-In
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
