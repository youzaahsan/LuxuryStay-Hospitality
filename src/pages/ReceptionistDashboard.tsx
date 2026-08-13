import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Room, Reservation } from '../types';
import { LogIn, LogOut, CalendarCheck, BedDouble, Search, ChevronRight, UserCheck } from 'lucide-react';

export const ReceptionistDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rmRes, resRes] = await Promise.all([
          api.getRooms(),
          api.getReservations(),
        ]);
        setRooms(rmRes.data);
        setReservations(resRes.data);
      } catch (err) {
        console.error('Failed to load reception data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  const todayCheckIns = reservations.filter(
    (r) => r.checkInDate && r.checkInDate.startsWith(todayStr) && r.status === 'CONFIRMED'
  );

  const todayCheckOuts = reservations.filter(
    (r) => r.checkOutDate && r.checkOutDate.startsWith(todayStr) && r.status === 'CHECKED_IN'
  );

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            FRONT DESK HUB
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            RECEPTIONIST COMMAND
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/check-in"
            className="px-6 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.15em] border border-[#0F0F0F] hover:bg-[#FF3E00] flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" /> Express Check-In
          </Link>
          <Link
            to="/check-out"
            className="px-6 py-3 bg-[#FF3E00] text-white text-xs font-black uppercase tracking-[0.15em] border border-[#0F0F0F] hover:bg-[#0F0F0F] flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Express Check-Out
          </Link>
        </div>
      </div>

      {/* TODAY'S SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            ARRIVALS TODAY
          </span>
          <div className="text-3xl font-black mt-2 text-[#0F0F0F]">{todayCheckIns.length}</div>
          <p className="text-[10px] font-bold text-[#FF3E00] uppercase tracking-wider mt-1">
            Pending Check-In
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            DEPARTURES TODAY
          </span>
          <div className="text-3xl font-black mt-2 text-[#0F0F0F]">{todayCheckOuts.length}</div>
          <p className="text-[10px] font-bold text-[#FF3E00] uppercase tracking-wider mt-1">
            Pending Check-Out
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            AVAILABLE ROOMS
          </span>
          <div className="text-3xl font-black mt-2 text-[#0F0F0F]">
            {rooms.filter((r) => r.status === 'AVAILABLE').length}
          </div>
          <p className="text-[10px] font-bold text-[#0F0F0F]/60 uppercase tracking-wider mt-1">
            Ready for Guest Check-In
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            OCCUPIED SUITES
          </span>
          <div className="text-3xl font-black mt-2 text-[#0F0F0F]">
            {rooms.filter((r) => r.status === 'OCCUPIED').length}
          </div>
          <p className="text-[10px] font-bold text-[#FF3E00] uppercase tracking-wider mt-1">
            Active Guest In-House
          </p>
        </div>
      </div>

      {/* ARRIVALS & DEPARTURES SPLIT TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ARRIVALS */}
        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#0F0F0F]">
            <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
              <LogIn className="w-5 h-5 text-[#FF3E00]" /> Today's Arrivals ({todayCheckIns.length})
            </h3>
            <Link to="/check-in" className="text-xs font-bold uppercase text-[#FF3E00] underline">
              Check-In View &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {todayCheckIns.length === 0 ? (
              <p className="p-4 text-center border border-dashed border-[#0F0F0F] text-xs font-serif italic text-[#0F0F0F]/60">
                No pending arrivals scheduled for today.
              </p>
            ) : (
              todayCheckIns.map((res) => (
                <div
                  key={res._id}
                  className="p-3 border border-[#0F0F0F] flex items-center justify-between bg-[#F9F9F7]"
                >
                  <div>
                    <span className="font-mono text-[10px] font-black text-[#FF3E00]">
                      {res.reservationCode}
                    </span>
                    <h4 className="text-xs font-black uppercase">{res.guest?.fullName}</h4>
                    <p className="text-[10px] text-[#0F0F0F]/60 font-serif">
                      {res.roomType?.name} • {res.numberOfGuests} Guests
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/check-in?code=${res.reservationCode}`)}
                    className="px-3 py-1.5 bg-[#0F0F0F] text-white text-[10px] font-black uppercase tracking-wider border border-[#0F0F0F] hover:bg-[#FF3E00]"
                  >
                    Check In
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* DEPARTURES */}
        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#0F0F0F]">
            <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
              <LogOut className="w-5 h-5 text-[#FF3E00]" /> Today's Departures ({todayCheckOuts.length})
            </h3>
            <Link to="/check-out" className="text-xs font-bold uppercase text-[#FF3E00] underline">
              Check-Out View &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {todayCheckOuts.length === 0 ? (
              <p className="p-4 text-center border border-dashed border-[#0F0F0F] text-xs font-serif italic text-[#0F0F0F]/60">
                No departures scheduled for today.
              </p>
            ) : (
              todayCheckOuts.map((res) => (
                <div
                  key={res._id}
                  className="p-3 border border-[#0F0F0F] flex items-center justify-between bg-[#F9F9F7]"
                >
                  <div>
                    <span className="font-mono text-[10px] font-black text-[#FF3E00]">
                      {res.reservationCode}
                    </span>
                    <h4 className="text-xs font-black uppercase">{res.guest?.fullName}</h4>
                    <p className="text-[10px] text-[#0F0F0F]/60 font-serif">
                      Room {res.room?.roomNumber || 'N/A'} • {res.roomType?.name}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/check-out?code=${res.reservationCode}`)}
                    className="px-3 py-1.5 bg-[#FF3E00] text-white text-[10px] font-black uppercase tracking-wider border border-[#0F0F0F] hover:bg-[#0F0F0F]"
                  >
                    Check Out
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
