import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Reservation, Room, RoomType, Guest } from '../types';
import { Modal } from '../components/Modal';
import { CalendarCheck, Plus, Search, Filter, XCircle, CheckCircle, BedDouble } from 'lucide-react';

export const ReservationsPage: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Reservation Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [guestId, setGuestId] = useState('');
  const [roomTypeId, setRoomTypeId] = useState('');
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState(
    new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [numberOfGuests, setNumberOfGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Assign Room Modal State
  const [assignRes, setAssignRes] = useState<Reservation | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState('');

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const [resData, rtData, gData] = await Promise.all([
        api.getReservations(),
        api.getRoomTypes(),
        api.getGuests(),
      ]);
      setReservations(resData.data);
      setRoomTypes(rtData.data);
      setGuests(gData.data);
      if (rtData.data.length > 0) setRoomTypeId(rtData.data[0]._id);
      if (gData.data.length > 0) setGuestId(gData.data[0]._id);
    } catch (err) {
      console.error('Failed to load reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createReservation({
        guestId,
        roomTypeId,
        checkInDate,
        checkOutDate,
        numberOfGuests,
        specialRequests,
      });
      setIsCreateOpen(false);
      fetchReservations();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create reservation');
    }
  };

  const handleCancelReservation = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await api.cancelReservation(id);
      fetchReservations();
    } catch (err) {
      alert('Failed to cancel reservation');
    }
  };

  const openAssignModal = async (res: Reservation) => {
    setAssignRes(res);
    try {
      const rmData = await api.getRooms({
        status: 'AVAILABLE',
        isClean: 'true',
        roomTypeId: res.roomType?._id,
      });
      setAvailableRooms(rmData.data);
      if (rmData.data.length > 0) setSelectedRoomId(rmData.data[0]._id);
    } catch (err) {
      console.error('Failed to load rooms for assignment:', err);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignRes || !selectedRoomId) return;

    try {
      await api.assignRoomToReservation(assignRes._id, selectedRoomId);
      setAssignRes(null);
      fetchReservations();
    } catch (err) {
      alert('Failed to assign room');
    }
  };

  const filteredReservations = reservations.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const codeMatch = r.reservationCode?.toLowerCase().includes(q);
      const nameMatch = r.guest?.fullName?.toLowerCase().includes(q);
      if (!codeMatch && !nameMatch) return false;
    }
    return true;
  });

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            RESERVATIONS REGISTRY
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            GUEST BOOKINGS &amp; STAYS
          </h1>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-6 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.15em] hover:bg-[#FF3E00] border border-[#0F0F0F] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Reservation
        </button>
      </div>

      {/* FILTER CONTROLS */}
      <div className="p-4 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Search className="w-4 h-4 text-[#0F0F0F]/60" />
          <input
            type="text"
            placeholder="Search code or guest name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="p-2 text-xs font-bold border border-[#0F0F0F] bg-[#F9F9F7] w-full md:w-64"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {['ALL', 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider border border-[#0F0F0F] ${
                statusFilter === st ? 'bg-[#0F0F0F] text-white' : 'bg-[#F9F9F7] text-[#0F0F0F]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* RESERVATION TABLE */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#0F0F0F] bg-[#F9F9F7] font-black uppercase tracking-wider">
                <th className="p-3">Code</th>
                <th className="p-3">Guest</th>
                <th className="p-3">Suite Type</th>
                <th className="p-3">Assigned Room</th>
                <th className="p-3">Check-In / Out</th>
                <th className="p-3">Total Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((r) => (
                <tr key={r._id} className="border-b border-[#0F0F0F]/20 hover:bg-[#F9F9F7]">
                  <td className="p-3 font-mono font-black text-[#FF3E00]">{r.reservationCode}</td>
                  <td className="p-3 font-extrabold uppercase">{r.guest?.fullName}</td>
                  <td className="p-3 font-bold uppercase">{r.roomType?.name}</td>
                  <td className="p-3">
                    {r.room ? (
                      <span className="px-2 py-0.5 bg-[#0F0F0F] text-white font-mono text-[10px] font-bold">
                        Room {r.room.roomNumber}
                      </span>
                    ) : (
                      <span className="text-[10px] font-serif italic text-[#0F0F0F]/60">Unassigned</span>
                    )}
                  </td>
                  <td className="p-3 font-mono text-[11px]">
                    {r.checkInDate} &rarr; {r.checkOutDate}
                  </td>
                  <td className="p-3 font-black text-[#0F0F0F]">${r.totalAmount}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 text-[9px] font-black uppercase border border-[#0F0F0F] ${
                        r.status === 'CONFIRMED' || r.status === 'CHECKED_IN'
                          ? 'bg-[#FF3E00] text-white'
                          : 'bg-[#F9F9F7]'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 text-right flex justify-end gap-2">
                    {!r.room && r.status !== 'CANCELLED' && (
                      <button
                        onClick={() => openAssignModal(r)}
                        className="px-2.5 py-1 bg-[#0F0F0F] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#FF3E00]"
                      >
                        Assign Room
                      </button>
                    )}
                    {r.status !== 'CANCELLED' && r.status !== 'CHECKED_OUT' && (
                      <button
                        onClick={() => handleCancelReservation(r._id)}
                        className="px-2.5 py-1 bg-transparent text-[#FF3E00] text-[10px] font-bold uppercase tracking-wider border border-[#FF3E00] hover:bg-[#FF3E00] hover:text-white"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE RESERVATION MODAL */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="CREATE NEW RESERVATION"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              SELECT GUEST
            </label>
            <select
              value={guestId}
              onChange={(e) => setGuestId(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            >
              {guests.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.fullName} ({g.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              SUITE TYPE CATEGORY
            </label>
            <select
              value={roomTypeId}
              onChange={(e) => setRoomTypeId(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            >
              {roomTypes.map((rt) => (
                <option key={rt._id} value={rt._id}>
                  {rt.name} (${rt.basePrice} / night)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                CHECK-IN
              </label>
              <input
                type="date"
                required
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                CHECK-OUT
              </label>
              <input
                type="date"
                required
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              SPECIAL REQUESTS
            </label>
            <textarea
              rows={2}
              placeholder="High floor, extra pillows..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-6 py-2.5 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00]"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* ASSIGN ROOM MODAL */}
      <Modal
        isOpen={!!assignRes}
        onClose={() => setAssignRes(null)}
        title={`ASSIGN ROOM: ${assignRes?.reservationCode}`}
        subtitle={`Suite Type: ${assignRes?.roomType?.name}`}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              SELECT AVAILABLE &amp; CLEAN ROOM
            </label>
            {availableRooms.length === 0 ? (
              <p className="p-3 bg-[#FF3E00] text-white text-xs font-bold uppercase">
                No clean rooms currently available for this category.
              </p>
            ) : (
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              >
                {availableRooms.map((rm) => (
                  <option key={rm._id} value={rm._id}>
                    Room {rm.roomNumber} (Floor {rm.floor})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAssignRes(null)}
              className="px-6 py-2.5 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={availableRooms.length === 0}
              className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00]"
            >
              Save Room Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
