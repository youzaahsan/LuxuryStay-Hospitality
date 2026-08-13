import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, Role } from '../types';
import { Modal } from '../components/Modal';
import { Users, Plus, Shield, UserCheck } from 'lucide-react';

export const StaffPage: React.FC = () => {
  const [staffList, setStaffList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('RECEPTIONIST');
  const [department, setDepartment] = useState('Front Desk');

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await api.getStaff();
      setStaffList(res.data);
    } catch (err) {
      console.error('Error fetching staff roster:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createStaff({
        name,
        email,
        phone,
        role,
        department,
      });
      setIsModalOpen(false);
      fetchStaff();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add staff member');
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6 flex justify-between items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            HUMAN RESOURCES
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            STAFF ROSTER DIRECTORY
          </h1>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-[0.15em] hover:bg-[#FF3E00] border border-[#0F0F0F] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Staff Member
        </button>
      </div>

      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#0F0F0F] bg-[#F9F9F7] font-black uppercase tracking-wider">
                <th className="p-3">Staff Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Department</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {staffList.map((st) => (
                <tr key={st._id} className="border-b border-[#0F0F0F]/20 hover:bg-[#F9F9F7]">
                  <td className="p-3 font-extrabold uppercase text-[#0F0F0F]">{st.name}</td>
                  <td className="p-3 font-mono">{st.email}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 bg-[#0F0F0F] text-white text-[9px] font-black uppercase">
                      {st.role}
                    </span>
                  </td>
                  <td className="p-3 uppercase font-bold text-[#FF3E00]">{st.department || 'General'}</td>
                  <td className="p-3">
                    <span className="text-[10px] font-bold uppercase text-emerald-700">Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD STAFF MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="REGISTER NEW STAFF MEMBER"
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              FULL NAME
            </label>
            <input
              type="text"
              required
              placeholder="Sebastian Vance"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
              WORK EMAIL
            </label>
            <input
              type="email"
              required
              placeholder="sebastian@luxurystay.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                ROLE
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="MANAGER">MANAGER</option>
                <option value="RECEPTIONIST">RECEPTIONIST</option>
                <option value="HOUSEKEEPING">HOUSEKEEPING</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-[#0F0F0F] mb-1">
                DEPARTMENT
              </label>
              <input
                type="text"
                required
                placeholder="Front Desk"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full p-2.5 border border-[#0F0F0F] text-xs font-bold bg-[#F9F9F7]"
              />
            </div>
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
              Save Staff Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
