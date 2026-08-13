import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Room, RoomType, RoomStatus } from '../types';
import { Modal } from '../components/Modal';
import { BedDouble, Plus, Filter, Sparkles, Wrench, CheckCircle } from 'lucide-react';

export const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [loading, setLoading] = useState(true);

  // Status Filter
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Create Room Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [roomNumber, setRoomNumber] = useState('');
  const [roomTypeId, setRoomTypeId] = useState('');
  const [floor, setFloor] = useState(1);
  const [notes, setNotes] = useState('');

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const [rRes, rtRes] = await Promise.all([
        api.getRooms(),
        api.getRoomTypes(),
      ]);
      setRooms(rRes.data);
      setRoomTypes(rtRes.data);
      if (rtRes.data.length > 0) setRoomTypeId(rtRes.data[0]._id);
    } catch (err) {
      console.error('Error fetching rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createRoom({
        roomNumber,
        roomTypeId,
        floor,
        notes,
      });
      setIsCreateOpen(false);
      fetchRooms();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create room');
    }
  };

  const handleUpdateStatus = async (roomId: string, newStatus: RoomStatus, isClean?: boolean) => {
    try {
      await api.updateRoomStatus(roomId, newStatus, isClean);
      fetchRooms();
    } catch (err) {
      alert('Failed to update room status');
    }
  };

  const filteredRooms = rooms.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            SUITE INVENTORY &amp; STATUS
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            ROOM INVENTORY MANAGEMENT
          </h1>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-6 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.15em] hover:bg-[#FF3E00] border border-[#0F0F0F] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add New Suite
        </button>
      </div>

      {/* FILTER BUTTONS */}
      <div className="p-4 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] flex flex-wrap gap-2">
        {['ALL', 'AVAILABLE', 'RESERVED', 'OCCUPIED', 'CLEANING', 'MAINTENANCE'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider border border-[#0F0F0F] ${
              statusFilter === st ? 'bg-[#0F0F0F] text-white' : 'bg-[#F9F9F7] text-[#0F0F0F]'
            }`}
          >
            {st} ({st === 'ALL' ? rooms.length : rooms.filter((r) => r.status === st).length})
          </button>
        ))}
      </div>

      {/* ROOMS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredRooms.map((rm) => (
          <div
            key={rm._id}
            className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-3xl font-black text-[#0F0F0F]">{rm.roomNumber}</span>
                <span
                  className={`px-2 py-0.5 text-[9px] font-black uppercase border border-[#0F0F0F] ${
                    rm.status === 'AVAILABLE'
                      ? 'bg-[#F9F9F7] text-[#0F0F0F]'
                      : rm.status === 'OCCUPIED' || rm.status === 'RESERVED'
                      ? 'bg-[#FF3E00] text-white'
                      : 'bg-[#0F0F0F] text-white'
                  }`}
                >
                  {rm.status}
                </span>
              </div>

              <h4 className="text-xs font-black uppercase text-[#FF3E00]">
                {rm.roomType?.name || 'Suite'}
              </h4>
              <p className="text-[10px] font-mono text-[#0F0F0F]/60">Floor {rm.floor}</p>

              <div className="mt-3 text-[10px] font-bold uppercase">
                Sanitation Status:{' '}
                <span className={rm.isClean ? 'text-emerald-700' : 'text-[#FF3E00]'}>
                  {rm.isClean ? 'Cleaned &amp; Inspected' : 'Dirty / Cleaning Pending'}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#0F0F0F]/20 grid grid-cols-2 gap-2">
              {rm.status !== 'AVAILABLE' && (
                <button
                  onClick={() => handleUpdateStatus(rm._id, 'AVAILABLE', true)}
                  className="px-2 py-1 bg-[#0F0F0F] text-white text-[9px] font-black uppercase tracking-wider hover:bg-[#FF3E00]"
                >
                  Set Available
                </button>
              )}
              {rm.status !== 'CLEANING' && (
                <button
                  onClick={() => handleUpdateStatus(rm._id, 'CLEANING', false)}
                  className="px-2 py-1 bg-[#F9F9F7] text-[#0F0F0F] border border-[#0F0F0F] text-[9px] font-black uppercase tracking-wider hover:bg-[#0F0F0F] hover:text-white"
                >
                  Set Cleaning
                </button>
              )}
              {rm.status !== 'MAINTENANCE' && (
                <button
                  onClick={() => handleUpdateStatus(rm._id, 'MAINTENANCE', false)}
                  className="px-2 py-1 bg-[#FF3E00] text-white text-[9px] font-black uppercase tracking-wider border border-[#0F0F0F] hover:bg-[#0F0F0F]"
                >
                  Set Maint.
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* CREATE ROOM MODAL */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="ADD NEW HOTEL SUITE"
      >
        <form onSubmit={handleCreateRoom} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              SUITE NUMBER
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 501"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              ROOM TYPE CATEGORY
            </label>
            <select
              value={roomTypeId}
              onChange={(e) => setRoomTypeId(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            >
              {roomTypes.map((rt) => (
                <option key={rt._id} value={rt._id}>
                  {rt.name} (${rt.basePrice}/night)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              FLOOR LEVEL
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={floor}
              onChange={(e) => setFloor(Number(e.target.value))}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              NOTES / FEATURES
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              Create Suite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
