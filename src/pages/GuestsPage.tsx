import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Guest } from '../types';
import { Modal } from '../components/Modal';
import { UserCheck, Plus, Search, ShieldCheck } from 'lucide-react';

export const GuestsPage: React.FC = () => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isOpen, setIsOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [idPassportNumber, setIdPassportNumber] = useState('');
  const [vipStatus, setVipStatus] = useState<any>('REGULAR');

  const fetchGuests = async () => {
    setLoading(true);
    try {
      const res = await api.getGuests();
      setGuests(res.data);
    } catch (err) {
      console.error('Error fetching guests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, []);

  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createGuest({
        fullName,
        email,
        phone,
        idPassportNumber,
        vipStatus,
      });
      setIsOpen(false);
      fetchGuests();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create guest profile');
    }
  };

  const filteredGuests = guests.filter(
    (g) =>
      g.fullName.toLowerCase().includes(search.toLowerCase()) ||
      g.email.toLowerCase().includes(search.toLowerCase()) ||
      g.idPassportNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            RESIDENT PROFILES
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            GUEST DIRECTORY &amp; VIP REGISTRY
          </h1>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="px-6 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.15em] hover:bg-[#FF3E00] border border-[#0F0F0F] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Register Guest
        </button>
      </div>

      <div className="p-4 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] flex items-center gap-3">
        <Search className="w-4 h-4 text-[#0F0F0F]/60" />
        <input
          type="text"
          placeholder="Search by name, email, or passport number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 text-xs font-bold border border-[#0F0F0F] bg-[#F9F9F7] w-full max-w-md"
        />
      </div>

      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#0F0F0F] bg-[#F9F9F7] font-black uppercase tracking-wider">
                <th className="p-3">Full Name</th>
                <th className="p-3">Contact Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">ID / Passport #</th>
                <th className="p-3">VIP Tier</th>
              </tr>
            </thead>
            <tbody>
              {filteredGuests.map((g) => (
                <tr key={g._id} className="border-b border-[#0F0F0F]/20 hover:bg-[#F9F9F7]">
                  <td className="p-3 font-extrabold uppercase text-[#0F0F0F]">{g.fullName}</td>
                  <td className="p-3 font-mono">{g.email}</td>
                  <td className="p-3 font-mono">{g.phone}</td>
                  <td className="p-3 font-mono font-bold text-[#FF3E00]">{g.idPassportNumber}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 text-[9px] font-black uppercase border border-[#0F0F0F] ${
                        g.vipStatus === 'PLATINUM' || g.vipStatus === 'GOLD'
                          ? 'bg-[#FF3E00] text-white'
                          : 'bg-[#0F0F0F] text-white'
                      }`}
                    >
                      {g.vipStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE GUEST MODAL */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="REGISTER GUEST PROFILE">
        <form onSubmit={handleCreateGuest} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              FULL LEGAL NAME
            </label>
            <input
              type="text"
              required
              placeholder="Elena Rostova"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                PHONE NUMBER
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                PASSPORT / ID NUMBER
              </label>
              <input
                type="text"
                required
                placeholder="P-8839201"
                value={idPassportNumber}
                onChange={(e) => setIdPassportNumber(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                VIP TIER
              </label>
              <select
                value={vipStatus}
                onChange={(e) => setVipStatus(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              >
                <option value="REGULAR">REGULAR</option>
                <option value="SILVER">SILVER</option>
                <option value="GOLD">GOLD</option>
                <option value="PLATINUM">PLATINUM</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-6 py-2.5 border border-[#0F0F0F] text-xs font-bold uppercase tracking-widest"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00]"
            >
              Save Guest Profile
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
