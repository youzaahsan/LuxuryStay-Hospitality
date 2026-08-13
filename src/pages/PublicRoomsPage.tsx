import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { RoomType } from '../types';
import { Modal } from '../components/Modal';
import { BedDouble, Users, Check, Search, Filter, ShieldCheck, ChevronRight } from 'lucide-react';

export const PublicRoomsPage: React.FC = () => {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);

  // Filters
  const [maxPrice, setMaxPrice] = useState<number>(2500);
  const [capacityFilter, setCapacityFilter] = useState<number>(0);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  // Form fields
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkOutDate, setCheckOutDate] = useState(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

  useEffect(() => {
    const fetchRoomTypes = async () => {
      try {
        const res = await api.getRoomTypes();
        setRoomTypes(res.data);
      } catch (err) {
        console.error('Error fetching room types:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoomTypes();
  }, []);

  const filteredRoomTypes = roomTypes.filter((rt) => {
    if (rt.basePrice > maxPrice) return false;
    if (capacityFilter > 0 && rt.maxCapacity < capacityFilter) return false;
    return true;
  });

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomType) return;

    try {
      const guestRes = await api.createGuest({
        fullName: guestName || 'Resident Guest',
        email: guestEmail || 'guest@example.com',
        phone: guestPhone || '+1-555-0199',
        idType: 'PASSPORT',
        idNumber: 'P' + Math.floor(100000 + Math.random() * 900000),
      });

      const res = await api.createReservation({
        guestId: guestRes.data._id,
        roomTypeId: selectedRoomType._id,
        checkInDate,
        checkOutDate,
        numberOfGuests: capacityFilter || 2,
      });

      setBookingSuccess(res.data.reservationCode);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Booking creation failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F9F7] py-12 px-6 lg:px-12 max-w-7xl mx-auto">
      <div className="border-b-2 border-[#0F0F0F] pb-8 mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
          SUITES CATALOG
        </span>
        <h1 className="text-4xl lg:text-6xl font-black uppercase tracking-tighter mt-1">
          LUXURY ACCOMMODATIONS
        </h1>
        <p className="text-sm font-serif italic text-[#0F0F0F]/80 mt-2 max-w-xl">
          Browse our suite collection, engineered with high-contrast architectural aesthetics and premier amenities.
        </p>
      </div>

      {/* FILTER CONTROLS */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] mb-12 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
            MAX PRICE PER NIGHT: ${maxPrice}
          </label>
          <input
            type="range"
            min={200}
            max={2500}
            step={50}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#FF3E00]"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
            MINIMUM GUEST CAPACITY
          </label>
          <select
            value={capacityFilter}
            onChange={(e) => setCapacityFilter(Number(e.target.value))}
            className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
          >
            <option value={0}>Any Capacity</option>
            <option value={1}>1+ Guests</option>
            <option value={2}>2+ Guests</option>
            <option value={3}>3+ Guests</option>
            <option value={4}>4+ Guests</option>
          </select>
        </div>

        <div className="text-right flex justify-end items-center gap-2">
          <span className="text-xs font-black uppercase tracking-widest text-[#FF3E00]">
            {filteredRoomTypes.length} Suites Available
          </span>
        </div>
      </div>

      {/* SUITES GRID */}
      {loading ? (
        <div className="p-12 text-center border border-[#0F0F0F] bg-[#FFFFFF] font-bold uppercase tracking-widest">
          Loading Luxury Suites Catalog...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRoomTypes.map((rt) => (
            <div
              key={rt._id}
              className="bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F] flex flex-col justify-between"
            >
              <div>
                <div className="relative h-64 border-b-2 border-[#0F0F0F] bg-[#0F0F0F] overflow-hidden">
                  <img
                    src={rt.images?.[0] || 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'}
                    alt={rt.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-[#0F0F0F] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 border border-[#FFFFFF]">
                    {rt.code}
                  </div>
                  <div className="absolute bottom-4 right-4 bg-[#FF3E00] text-white font-black text-sm px-3 py-1 border border-[#0F0F0F]">
                    ${rt.basePrice} <span className="text-[10px] font-normal">/ NIGHT</span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-2xl font-black uppercase tracking-tight">{rt.name}</h3>
                  <p className="text-xs text-[#0F0F0F]/80 font-serif italic mt-2 leading-relaxed">
                    {rt.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-[#F9F9F7] border border-[#0F0F0F]">
                      <Users className="w-3 h-3 inline mr-1" /> {rt.maxCapacity} Guests
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-[#F9F9F7] border border-[#0F0F0F]">
                      <BedDouble className="w-3 h-3 inline mr-1" /> {rt.bedConfig}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-[#F9F9F7] border border-[#0F0F0F]">
                      {rt.sizeSqFt} SQ FT
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#0F0F0F]/20 flex flex-wrap gap-1.5">
                    {rt.amenities.map((a, i) => (
                      <span key={i} className="text-[9px] font-extrabold uppercase tracking-widest text-[#FF3E00]">
                        • {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  onClick={() => {
                    setSelectedRoomType(rt);
                    setBookingSuccess(null);
                  }}
                  className="w-full py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-[#FF3E00] transition-colors border border-[#0F0F0F] flex items-center justify-center gap-2"
                >
                  Reserve Suite <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BOOKING MODAL */}
      <Modal
        isOpen={!!selectedRoomType}
        onClose={() => setSelectedRoomType(null)}
        title={`BOOK SUITE: ${selectedRoomType?.name}`}
        subtitle={`Base Rate: $${selectedRoomType?.basePrice} / night`}
      >
        {bookingSuccess ? (
          <div className="p-6 bg-[#FFFFFF] border border-[#0F0F0F] text-center space-y-4">
            <div className="w-12 h-12 bg-[#FF3E00] text-white rounded-full flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-black uppercase tracking-tight">RESERVATION CONFIRMED</h4>
            <p className="text-xs font-serif italic text-[#0F0F0F]/80">
              Your reservation code is <span className="font-mono font-black text-[#FF3E00]">{bookingSuccess}</span>.
            </p>
            <button
              onClick={() => setSelectedRoomType(null)}
              className="px-6 py-2.5 bg-[#0F0F0F] text-white border border-[#0F0F0F] text-xs font-black uppercase tracking-widest"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="space-y-4">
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
                  className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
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
                  className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                FULL NAME
              </label>
              <input
                type="text"
                required
                placeholder="Lord Alexander Sterling"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  required
                  placeholder="guest@example.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                  PHONE
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+1 555-0199"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedRoomType(null)}
                className="px-6 py-2.5 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00]"
              >
                Submit Reservation
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
