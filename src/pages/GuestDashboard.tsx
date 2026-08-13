import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Reservation, Invoice, HotelService, ServiceRequest } from '../types';
import { Modal } from '../components/Modal';
import { CalendarCheck, ConciergeBell, FileText, Star, BedDouble, CheckCircle } from 'lucide-react';

export const GuestDashboard: React.FC = () => {
  const { user, guest } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [services, setServices] = useState<HotelService[]>([]);
  const [myServiceRequests, setMyServiceRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Service Order Modal
  const [selectedService, setSelectedService] = useState<HotelService | null>(null);
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [orderNotes, setOrderNotes] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Review Feedback Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComments, setReviewComments] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resData, invData, srvData] = await Promise.all([
          api.getReservations(),
          api.getInvoices(),
          api.getServices(),
        ]);
        setReservations(resData.data);
        setInvoices(invData.data);
        setServices(srvData.data);
      } catch (err) {
        console.error('Failed to load guest portal data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleServiceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedRes || !selectedRes.room) return;

    try {
      await api.createServiceRequest({
        reservationId: selectedRes._id,
        roomId: selectedRes.room._id,
        serviceId: selectedService._id,
        quantity,
        notes: orderNotes,
      });
      setOrderSuccess(true);
    } catch (err) {
      alert('Failed to place service request');
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guest) return;

    try {
      await api.createFeedback({
        guestId: guest._id,
        overallRating: reviewRating,
        cleanlinessRating: reviewRating,
        serviceRating: reviewRating,
        amenitiesRating: reviewRating,
        comments: reviewComments,
      });
      setReviewSubmitted(true);
    } catch (err) {
      alert('Failed to submit review');
    }
  };

  const activeStay = reservations.find((r) => r.status === 'CHECKED_IN');

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* GUEST WELCOME BANNER */}
      <div className="border-b-2 border-[#0F0F0F] pb-6 bg-[#FFFFFF] p-8 border-2 shadow-[6px_6px_0px_#0F0F0F]">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
          RESIDENT GUEST PORTAL
        </span>
        <h1 className="text-3xl lg:text-5xl font-black uppercase tracking-tighter mt-1">
          WELCOME, {user?.name || guest?.fullName || 'VALUED RESIDENT'}
        </h1>
        <p className="text-xs font-serif italic text-[#0F0F0F]/80 mt-2">
          Manage your stay details, request bespoke room service, review charges, and submit feedback.
        </p>
      </div>

      {/* ACTIVE STAY HIGHLIGHT */}
      {activeStay ? (
        <div className="p-8 bg-[#0F0F0F] text-white border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#FF3E00]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-white/20">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FF3E00]">
                ACTIVE RESIDENCE
              </span>
              <h2 className="text-3xl font-black uppercase tracking-tight mt-1">
                ROOM {activeStay.room?.roomNumber || 'SUITE'}
              </h2>
              <p className="text-xs font-serif italic text-white/70">
                {activeStay.roomType?.name} • Reservation Code: {activeStay.reservationCode}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF3E00] block">
                CHECK-OUT DATE
              </span>
              <span className="text-xl font-black font-mono">{activeStay.checkOutDate}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => {
                setSelectedRes(activeStay);
                setSelectedService(services[0] || null);
                setOrderSuccess(false);
              }}
              className="px-6 py-3 bg-[#FF3E00] text-white text-xs font-black uppercase tracking-[0.15em] border border-[#0F0F0F] hover:bg-[#FFFFFF] hover:text-[#0F0F0F] transition-colors"
            >
              Request Room Service
            </button>
          </div>
        </div>
      ) : (
        <div className="p-8 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] text-center">
          <BedDouble className="w-8 h-8 mx-auto mb-2 text-[#FF3E00]" />
          <h3 className="text-xl font-black uppercase tracking-tight">NO ACTIVE CHECKED-IN STAY</h3>
          <p className="text-xs font-serif italic text-[#0F0F0F]/70 mt-1">
            Browse our luxury suite catalog and place an instant reservation request.
          </p>
          <Link
            to="/rooms-catalog"
            className="inline-block mt-4 px-6 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest border border-[#0F0F0F] hover:bg-[#FF3E00]"
          >
            Explore Suites Catalog
          </Link>
        </div>
      )}

      {/* BESPOKE SERVICES CATALOG */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#0F0F0F]">
          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
            <ConciergeBell className="w-5 h-5 text-[#FF3E00]" /> BESPOKE IN-SUITE SERVICES
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => (
            <div
              key={srv._id}
              className="p-5 border-2 border-[#0F0F0F] bg-[#F9F9F7] flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-[#0F0F0F] text-white">
                    {srv.category}
                  </span>
                  <span className="text-base font-black text-[#FF3E00]">${srv.price}</span>
                </div>
                <h4 className="text-base font-black uppercase">{srv.name}</h4>
                <p className="text-xs font-serif italic text-[#0F0F0F]/70 mt-1">{srv.description}</p>
              </div>

              {activeStay && (
                <button
                  onClick={() => {
                    setSelectedRes(activeStay);
                    setSelectedService(srv);
                    setOrderSuccess(false);
                  }}
                  className="mt-4 w-full py-2 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-wider hover:bg-[#FF3E00]"
                >
                  Order Service
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* FEEDBACK SUBMISSION */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <h3 className="text-xl font-black uppercase tracking-tight mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-[#FF3E00]" /> RESIDENT STAY REVIEW
        </h3>

        {reviewSubmitted ? (
          <div className="p-6 bg-[#F9F9F7] border border-[#0F0F0F] text-center">
            <CheckCircle className="w-8 h-8 text-[#FF3E00] mx-auto mb-2" />
            <h4 className="text-lg font-black uppercase">THANK YOU FOR YOUR FEEDBACK</h4>
            <p className="text-xs font-serif italic text-[#0F0F0F]/80">
              Your review has been dispatched to our general manager.
            </p>
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                OVERALL RATING (1 TO 5 STARS)
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className={`p-2 border border-[#0F0F0F] font-black text-sm ${
                      reviewRating >= star ? 'bg-[#FF3E00] text-white' : 'bg-[#F9F9F7]'
                    }`}
                  >
                    ★ {star}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                RESIDENT COMMENTS &amp; INSIGHTS
              </label>
              <textarea
                rows={3}
                required
                placeholder="Share your stay experience regarding our suites, dining, and staff service..."
                value={reviewComments}
                onChange={(e) => setReviewComments(e.target.value)}
                className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>

            <button
              type="submit"
              className="px-8 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00] border border-[#0F0F0F]"
            >
              Submit Review
            </button>
          </form>
        )}
      </div>

      {/* ORDER SERVICE MODAL */}
      <Modal
        isOpen={!!selectedService}
        onClose={() => setSelectedService(null)}
        title={`ORDER: ${selectedService?.name}`}
        subtitle={`Price: $${selectedService?.price}`}
      >
        {orderSuccess ? (
          <div className="p-6 text-center space-y-4">
            <CheckCircle className="w-10 h-10 text-[#FF3E00] mx-auto" />
            <h4 className="text-xl font-black uppercase">ORDER DISPATCHED</h4>
            <p className="text-xs font-serif italic text-[#0F0F0F]/80">
              Our staff has received your order and is processing it now.
            </p>
            <button
              onClick={() => setSelectedService(null)}
              className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleServiceOrder} className="space-y-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                QUANTITY
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                DELIVERY NOTES / SPECIAL INSTRUCTIONS
              </label>
              <textarea
                rows={2}
                placeholder="Specific delivery time or preferences..."
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                className="w-full p-3 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="px-6 py-2.5 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00]"
              >
                Confirm Order (${(selectedService?.price || 0) * quantity})
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
