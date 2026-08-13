import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { RoomType, Feedback } from '../types';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Users,
  Search,
  Check,
  Star,
  Sparkles,
  ShieldCheck,
  Coffee,
  Waves,
  Car,
  Clock,
  ChevronRight,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Quick Reservation Search Form
  const [searchCheckIn, setSearchCheckIn] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [searchCheckOut, setSearchCheckOut] = useState<string>(
    new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [searchGuests, setSearchGuests] = useState<number>(2);

  // Booking Modal State
  const [selectedRoomType, setSelectedRoomType] = useState<RoomType | null>(null);
  const [guestName, setGuestName] = useState<string>('');
  const [guestEmail, setGuestEmail] = useState<string>('');
  const [guestPhone, setGuestPhone] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rtRes, fbRes] = await Promise.all([
          api.getRoomTypes(),
          api.getFeedback(),
        ]);
        setRoomTypes(rtRes.data);
        setFeedbacks(fbRes.data);
      } catch (err) {
        console.error('Error fetching landing data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomType) return;

    try {
      // 1. Create or ensure Guest
      const guestRes = await api.createGuest({
        fullName: guestName || 'Valued Guest',
        email: guestEmail || 'guest@example.com',
        phone: guestPhone || '+1-555-0199',
        idType: 'PASSPORT',
        idNumber: 'P' + Math.floor(100000 + Math.random() * 900000),
      });

      // 2. Create Reservation
      const res = await api.createReservation({
        guestId: guestRes.data._id,
        roomTypeId: selectedRoomType._id,
        checkInDate: searchCheckIn,
        checkOutDate: searchCheckOut,
        numberOfGuests: searchGuests,
        specialRequests,
      });

      setBookingSuccess(res.data.reservationCode);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Booking creation failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#0F0F0F] flex flex-col font-sans">
      {/* HERO SECTION */}
      <section className="relative min-h-[85vh] border-b border-[#0F0F0F] flex flex-col lg:flex-row overflow-hidden">
        {/* Decorative Background Text */}
        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center opacity-[0.03] pointer-events-none select-none z-0">
          <span className="text-[28rem] lg:text-[42rem] font-black leading-none">&amp;</span>
        </div>

        {/* Left Hero Pane */}
        <div className="w-full lg:w-1/2 p-8 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#0F0F0F] relative z-10">
          <span className="text-xs font-bold uppercase tracking-[0.3em] mb-4 text-[#FF3E00]">
            ARCHIVE 2026 / LUXURY STAY
          </span>
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black leading-[0.85] tracking-tighter mb-8 uppercase">
            BOLD<br />
            SANCTUARY<br />
            SYSTEM
          </h1>
          <p className="max-w-md text-lg leading-relaxed font-serif italic text-[#0F0F0F]/80">
            An architectural luxury playground where brutalist structure meets flawless high-end hospitality services.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <a
              href="#suites"
              className="px-8 py-4 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-[#FF3E00] transition-colors border border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] flex items-center gap-3"
            >
              Explore Suites <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/rooms-catalog"
              className="px-8 py-4 bg-transparent text-[#0F0F0F] text-xs font-black uppercase tracking-[0.2em] border border-[#0F0F0F] hover:bg-[#0F0F0F] hover:text-white transition-colors"
            >
              Instant Booking
            </Link>
          </div>
        </div>

        {/* Right Hero Feature Split */}
        <div className="w-full lg:w-1/2 flex flex-col relative z-10">
          <div className="h-1/2 border-b border-[#0F0F0F] p-8 lg:p-12 flex flex-col justify-end group cursor-pointer hover:bg-[#0F0F0F] hover:text-white transition-colors">
            <div className="flex justify-between items-start">
              <span className="text-5xl font-black">01</span>
              <span className="text-xs font-extrabold uppercase tracking-widest bg-[#0F0F0F] text-white px-3 py-1 group-hover:bg-[#FF3E00] border border-[#0F0F0F]">
                PRESIDENTIAL
              </span>
            </div>
            <h2 className="text-4xl font-extrabold mt-4 tracking-tight uppercase">PENTHOUSE SUITES</h2>
            <p className="mt-2 opacity-70 font-serif italic">Panoramic cityscape views with private hydrotherapy plunge pool.</p>
          </div>

          <div className="h-1/2 p-8 lg:p-12 flex flex-col justify-end group cursor-pointer hover:bg-[#FF3E00] hover:text-white transition-colors">
            <div className="flex justify-between items-start">
              <span className="text-5xl font-black">02</span>
              <span className="text-xs font-extrabold uppercase tracking-widest border border-[#0F0F0F] px-3 py-1 group-hover:border-white">
                CONCIERGE
              </span>
            </div>
            <h2 className="text-4xl font-extrabold mt-4 tracking-tight uppercase">BESPOKE SERVICES</h2>
            <p className="mt-2 opacity-80 font-serif italic">24/7 butler service, private transfers, and Michelin-star dining.</p>
          </div>
        </div>
      </section>

      {/* QUICK AVAILABILITY SEARCH BAR */}
      <section className="bg-[#FFFFFF] border-b border-[#0F0F0F] p-6 lg:p-8 z-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#FF3E00] mb-4">
            CHECK SUITE AVAILABILITY
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/rooms-catalog?checkIn=${searchCheckIn}&checkOut=${searchCheckOut}&guests=${searchGuests}`);
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="p-3 border border-[#0F0F0F] bg-[#F9F9F7]">
              <label className="block text-[10px] font-black uppercase tracking-wider text-[#0F0F0F]/60 mb-1">
                CHECK-IN DATE
              </label>
              <input
                type="date"
                value={searchCheckIn}
                onChange={(e) => setSearchCheckIn(e.target.value)}
                className="w-full bg-transparent text-sm font-bold border-none outline-none"
              />
            </div>

            <div className="p-3 border border-[#0F0F0F] bg-[#F9F9F7]">
              <label className="block text-[10px] font-black uppercase tracking-wider text-[#0F0F0F]/60 mb-1">
                CHECK-OUT DATE
              </label>
              <input
                type="date"
                value={searchCheckOut}
                onChange={(e) => setSearchCheckOut(e.target.value)}
                className="w-full bg-transparent text-sm font-bold border-none outline-none"
              />
            </div>

            <div className="p-3 border border-[#0F0F0F] bg-[#F9F9F7]">
              <label className="block text-[10px] font-black uppercase tracking-wider text-[#0F0F0F]/60 mb-1">
                GUESTS / CAPACITY
              </label>
              <select
                value={searchGuests}
                onChange={(e) => setSearchGuests(Number(e.target.value))}
                className="w-full bg-transparent text-sm font-bold border-none outline-none"
              >
                <option value={1}>1 Guest (Solo Traveler)</option>
                <option value={2}>2 Guests (Couple Suite)</option>
                <option value={3}>3 Guests (Executive)</option>
                <option value={4}>4 Guests (Family Penthouse)</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full h-full py-4 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-[#FF3E00] transition-colors flex items-center justify-center gap-2 border border-[#0F0F0F]"
            >
              <Search className="w-4 h-4" /> Check Availability
            </button>
          </form>
        </div>
      </section>

      {/* FEATURED SUITES CATALOG */}
      <section id="suites" className="py-20 px-6 lg:px-12 border-b border-[#0F0F0F] max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 pb-6 border-b border-[#0F0F0F]">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
              CURATED COLLECTION
            </span>
            <h2 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter mt-1">
              LUXURY SUITES &amp; VILLAS
            </h2>
          </div>
          <Link
            to="/rooms-catalog"
            className="mt-4 md:mt-0 text-xs font-bold uppercase tracking-widest text-[#0F0F0F] underline hover:text-[#FF3E00] transition-colors"
          >
            View All Room Categories &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {roomTypes.map((rt) => (
            <div
              key={rt._id}
              className="bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F] flex flex-col justify-between group hover:-translate-y-1 transition-transform duration-200"
            >
              <div>
                <div className="relative h-64 border-b-2 border-[#0F0F0F] overflow-hidden bg-[#0F0F0F]">
                  <img
                    src={rt.images?.[0] || 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'}
                    alt={rt.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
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
                  <p className="text-xs text-[#0F0F0F]/70 font-serif italic mt-2 line-clamp-2">
                    {rt.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-[#F9F9F7] border border-[#0F0F0F]">
                      <Users className="w-3 h-3 inline mr-1" /> Max {rt.maxCapacity} Guests
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-[#F9F9F7] border border-[#0F0F0F]">
                      <BedDouble className="w-3 h-3 inline mr-1" /> {rt.bedConfig}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-[#F9F9F7] border border-[#0F0F0F]">
                      {rt.sizeSqFt} SQ FT
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#0F0F0F]/20 flex flex-wrap gap-1.5">
                    {rt.amenities.slice(0, 4).map((a, i) => (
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
                  Book Suite Now <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AMENITIES & SERVICES BRUTALIST GRID */}
      <section className="py-20 bg-[#0F0F0F] text-white border-b border-[#0F0F0F]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
              WORLD-CLASS CONCIERGE
            </span>
            <h2 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter mt-2">
              SIGNATURE HOSPITALITY
            </h2>
            <p className="mt-4 font-serif italic text-white/70">
              Immerse yourself in precision-engineered luxury experiences crafted for the discerning traveler.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-8 border border-white/20 bg-[#161616] hover:border-[#FF3E00] transition-colors">
              <Coffee className="w-8 h-8 text-[#FF3E00] mb-4" />
              <h3 className="text-lg font-black uppercase tracking-tight">Michelin Dining</h3>
              <p className="text-xs text-white/60 font-serif italic mt-2">
                24-hour gourmet in-suite dining crafted by renowned international executive chefs.
              </p>
            </div>

            <div className="p-8 border border-white/20 bg-[#161616] hover:border-[#FF3E00] transition-colors">
              <Waves className="w-8 h-8 text-[#FF3E00] mb-4" />
              <h3 className="text-lg font-black uppercase tracking-tight">Hydrothermal Spa</h3>
              <p className="text-xs text-white/60 font-serif italic mt-2">
                Holistic wellness therapies, private sauna chambers, and temperature-controlled infinity pools.
              </p>
            </div>

            <div className="p-8 border border-white/20 bg-[#161616] hover:border-[#FF3E00] transition-colors">
              <Car className="w-8 h-8 text-[#FF3E00] mb-4" />
              <h3 className="text-lg font-black uppercase tracking-tight">Private Airport Chauffeur</h3>
              <p className="text-xs text-white/60 font-serif italic mt-2">
                Seamless Rolls-Royce luxury transfers to and from executive airport terminals.
              </p>
            </div>

            <div className="p-8 border border-white/20 bg-[#161616] hover:border-[#FF3E00] transition-colors">
              <Sparkles className="w-8 h-8 text-[#FF3E00] mb-4" />
              <h3 className="text-lg font-black uppercase tracking-tight">Personal Butler</h3>
              <p className="text-xs text-white/60 font-serif italic mt-2">
                Dedicated personal butler service for unpacking, reservations, and custom itinerary planning.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* GUEST TESTIMONIALS */}
      <section className="py-20 px-6 lg:px-12 max-w-7xl mx-auto w-full border-b border-[#0F0F0F]">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            VERIFIED FEEDBACK
          </span>
          <h2 className="text-4xl font-black uppercase tracking-tighter mt-1">GUEST REVIEWS</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {feedbacks.slice(0, 3).map((fb, idx) => (
            <div
              key={fb._id || idx}
              className="p-8 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#FF3E00] mb-4">
                  {[...Array(fb.overallRating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm font-serif italic text-[#0F0F0F] leading-relaxed">
                  "{fb.comments}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#0F0F0F]/20 flex items-center justify-between">
                <div>
                  <span className="block text-xs font-black uppercase tracking-tight">
                    {fb.guest?.fullName || 'Anonymous Resident'}
                  </span>
                  <span className="text-[10px] text-[#FF3E00] font-bold uppercase tracking-widest">
                    Verified Stay
                  </span>
                </div>
                <ShieldCheck className="w-5 h-5 text-[#0F0F0F]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0F0F0F] text-white py-12 px-6 lg:px-12 border-t border-[#0F0F0F] mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 border-b border-white/20 pb-8">
          <div>
            <div className="text-2xl font-black tracking-tighter uppercase mb-1">
              LUXURYSTAY / 02
            </div>
            <p className="text-xs text-white/60 font-serif italic">
              Bespoke luxury hospitality architecture &amp; operational systems.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 text-xs font-bold uppercase tracking-widest text-white/80">
            <span>London / UK</span>
            <span>43.1200° N, 12.3800° E</span>
            <span>24/7 Front Desk: +1 (800) 589-7829</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] uppercase font-bold tracking-[0.2em] text-white/50 gap-4">
          <div>&copy; 2026 LUXURYSTAY HOSPITALITY GROUP. ALL RIGHTS RESERVED.</div>
          <div className="flex gap-6">
            <Link to="/login" className="hover:text-white transition-colors">
              Staff Portal Access
            </Link>
            <a href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </footer>

      {/* BOOKING MODAL */}
      <Modal
        isOpen={!!selectedRoomType}
        onClose={() => setSelectedRoomType(null)}
        title={`BOOK SUITE: ${selectedRoomType?.name}`}
        subtitle={`Base Rate: $${selectedRoomType?.basePrice} / night • Max Guests: ${selectedRoomType?.maxCapacity}`}
      >
        {bookingSuccess ? (
          <div className="p-6 bg-[#FFFFFF] border border-[#0F0F0F] text-center space-y-4">
            <div className="w-12 h-12 bg-[#FF3E00] text-white rounded-full flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-black uppercase tracking-tight">RESERVATION CONFIRMED</h4>
            <p className="text-xs font-serif italic text-[#0F0F0F]/80">
              Your booking code is <span className="font-mono font-black text-[#FF3E00]">{bookingSuccess}</span>.
              A confirmation email has been dispatched.
            </p>
            <div className="pt-4 flex justify-center gap-4">
              <Link
                to="/login"
                className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest border border-[#0F0F0F]"
              >
                Sign In To Manage Stay
              </Link>
              <button
                onClick={() => setSelectedRoomType(null)}
                className="px-6 py-2.5 bg-transparent border border-[#0F0F0F] text-xs font-black uppercase tracking-widest"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                  CHECK-IN DATE
                </label>
                <input
                  type="date"
                  required
                  value={searchCheckIn}
                  onChange={(e) => setSearchCheckIn(e.target.value)}
                  className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                  CHECK-OUT DATE
                </label>
                <input
                  type="date"
                  required
                  value={searchCheckOut}
                  onChange={(e) => setSearchCheckOut(e.target.value)}
                  className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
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
                className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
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
                  placeholder="alexander@sterling.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                  PHONE NUMBER
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+1 (555) 019-2834"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                SPECIAL REQUESTS / DIETARY NOTES
              </label>
              <textarea
                rows={2}
                placeholder="Late arrival, high floor, airport transfer request..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#FFFFFF]"
              />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedRoomType(null)}
                className="px-6 py-3 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest hover:bg-[#0F0F0F] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-[#0F0F0F] text-white border border-[#0F0F0F] text-xs font-black uppercase tracking-[0.15em] hover:bg-[#FF3E00] transition-colors"
              >
                Confirm Booking Request
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
