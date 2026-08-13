import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { HotelService, ServiceRequest } from '../types';
import { Modal } from '../components/Modal';
import { ConciergeBell, Plus, CheckCircle, Clock } from 'lucide-react';

export const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<HotelService[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<any>('DINING');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(25);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sRes, rRes] = await Promise.all([
        api.getServices(),
        api.getServiceRequests(),
      ]);
      setServices(sRes.data);
      setRequests(rRes.data);
    } catch (err) {
      console.error('Error fetching service catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createService({
        name,
        category,
        description,
        price,
        isAvailable: true,
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Failed to add service catalog entry');
    }
  };

  const handleUpdateRequestStatus = async (reqId: string, status: string) => {
    try {
      await api.updateServiceRequestStatus(reqId, status);
      fetchData();
    } catch (err) {
      alert('Failed to update request status');
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6 flex justify-between items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            IN-SUITE AMENITIES &amp; DINING
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            HOTEL SERVICES CATALOG &amp; ORDERS
          </h1>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.15em] hover:bg-[#FF3E00] border border-[#0F0F0F] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Service Offer
        </button>
      </div>

      {/* SERVICE REQUESTS QUEUE */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <h3 className="text-lg font-black uppercase tracking-tight mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#FF3E00]" /> ACTIVE ROOM SERVICE ORDERS
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#0F0F0F] bg-[#F9F9F7] font-black uppercase tracking-wider">
                <th className="p-3">Room</th>
                <th className="p-3">Service Name</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Notes</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req._id} className="border-b border-[#0F0F0F]/20 hover:bg-[#F9F9F7]">
                  <td className="p-3 font-black text-sm text-[#0F0F0F]">
                    Room {req.room?.roomNumber || 'N/A'}
                  </td>
                  <td className="p-3 font-extrabold uppercase">{req.service?.name}</td>
                  <td className="p-3 font-mono font-bold">{req.quantity}</td>
                  <td className="p-3 font-serif italic text-[#0F0F0F]/70">{req.notes || '—'}</td>
                  <td className="p-3 font-bold uppercase text-[#FF3E00]">{req.status}</td>
                  <td className="p-3 text-right">
                    {req.status === 'PENDING' && (
                      <button
                        onClick={() => handleUpdateRequestStatus(req._id, 'IN_PROGRESS')}
                        className="px-3 py-1 bg-[#0F0F0F] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#FF3E00]"
                      >
                        Accept &amp; Prepare
                      </button>
                    )}
                    {req.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => handleUpdateRequestStatus(req._id, 'DELIVERED')}
                        className="px-3 py-1 bg-[#FF3E00] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-[#0F0F0F]"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SERVICES CATALOG GRID */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <h3 className="text-lg font-black uppercase tracking-tight mb-4">SERVICE CATALOG MANAGEMENT</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => (
            <div key={srv._id} className="p-5 border-2 border-[#0F0F0F] bg-[#F9F9F7] space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 bg-[#0F0F0F] text-white">
                  {srv.category}
                </span>
                <span className="text-base font-black text-[#FF3E00]">${srv.price}</span>
              </div>
              <h4 className="text-base font-black uppercase">{srv.name}</h4>
              <p className="text-xs font-serif italic text-[#0F0F0F]/70">{srv.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CREATE SERVICE MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="ADD NEW SERVICE CATALOG OFFERING"
      >
        <form onSubmit={handleCreateService} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              SERVICE TITLE
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Vintage Champagne & Caviar Platter"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                CATEGORY
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              >
                <option value="DINING">DINING</option>
                <option value="SPA">SPA</option>
                <option value="LAUNDRY">LAUNDRY</option>
                <option value="TRANSPORT">TRANSPORT</option>
                <option value="CONCIERGE">CONCIERGE</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                PRICE ($ USD)
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              DESCRIPTION
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-2.5 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00]"
            >
              Save Service Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
