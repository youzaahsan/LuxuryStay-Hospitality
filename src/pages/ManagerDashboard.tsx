import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import {
  BedDouble,
  DollarSign,
  CalendarCheck,
  Sparkles,
  Wrench,
  ChevronRight,
  TrendingUp,
  BarChart2,
} from 'lucide-react';

export const ManagerDashboard: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await api.getReportSummary();
        setSummary(res.data);
      } catch (err) {
        console.error('Failed to load manager summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <div className="border-b-2 border-[#0F0F0F] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
          OPERATIONS OVERVIEW
        </span>
        <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
          GENERAL MANAGER COMMAND
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            HOTEL OCCUPANCY
          </span>
          <div className="text-3xl font-black tracking-tight mt-2">{summary?.occupancyRate || 0}%</div>
          <p className="text-[10px] font-bold text-[#FF3E00] uppercase tracking-wider mt-1">
            {summary?.occupiedRooms || 0} / {summary?.totalRooms || 0} Rooms In Use
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            ACCUMULATED REVENUE
          </span>
          <div className="text-3xl font-black tracking-tight mt-2">
            ${(summary?.totalRevenue || 0).toLocaleString()}
          </div>
          <p className="text-[10px] font-bold text-[#0F0F0F]/60 uppercase tracking-wider mt-1">
            Settled Ledger Accounts
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            PENDING CLEANING
          </span>
          <div className="text-3xl font-black tracking-tight mt-2">
            {summary?.pendingHousekeeping || 0}
          </div>
          <p className="text-[10px] font-bold text-[#FF3E00] uppercase tracking-wider mt-1">
            Tasks Needing Staff Duty
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
            MAINTENANCE ISSUES
          </span>
          <div className="text-3xl font-black tracking-tight mt-2">
            {summary?.pendingMaintenance || 0}
          </div>
          <p className="text-[10px] font-bold text-[#0F0F0F]/60 uppercase tracking-wider mt-1">
            Reported Room Defects
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/reservations"
          className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] hover:bg-[#0F0F0F] hover:text-white group transition-colors"
        >
          <CalendarCheck className="w-8 h-8 text-[#FF3E00] mb-3" />
          <h3 className="text-xl font-black uppercase tracking-tight">Reservations Registry</h3>
          <p className="text-xs font-serif italic opacity-70 mt-1">Manage guest bookings, dates, and suite assignments.</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF3E00] group-hover:text-white">
            Manage Reservations &rarr;
          </div>
        </Link>

        <Link
          to="/housekeeping-board"
          className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] hover:bg-[#0F0F0F] hover:text-white group transition-colors"
        >
          <Sparkles className="w-8 h-8 text-[#FF3E00] mb-3" />
          <h3 className="text-xl font-black uppercase tracking-tight">Housekeeping Operations</h3>
          <p className="text-xs font-serif italic opacity-70 mt-1">Assign room cleaning shifts and track sanitation status.</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF3E00] group-hover:text-white">
            View Task Board &rarr;
          </div>
        </Link>

        <Link
          to="/reports"
          className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] hover:bg-[#0F0F0F] hover:text-white group transition-colors"
        >
          <BarChart2 className="w-8 h-8 text-[#FF3E00] mb-3" />
          <h3 className="text-xl font-black uppercase tracking-tight">Operations Reports</h3>
          <p className="text-xs font-serif italic opacity-70 mt-1">Generate comprehensive financial, occupancy, and guest logs.</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF3E00] group-hover:text-white">
            Run Reports &rarr;
          </div>
        </Link>
      </div>
    </div>
  );
};
