import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { AnalyticsSummary, ActivityLog } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  BedDouble,
  DollarSign,
  TrendingUp,
  Users,
  Sparkles,
  Wrench,
  LogIn,
  LogOut,
  CalendarCheck,
  ChevronRight,
  ShieldCheck,
  Activity,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [reportSummary, setReportSummary] = useState<any>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [timeRange, setTimeRange] = useState('30days');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [aRes, rRes, lRes] = await Promise.all([
          api.getAnalytics(timeRange),
          api.getReportSummary(),
          api.getActivityLogs({ limit: 6 }),
        ]);
        setAnalytics(aRes.data);
        setReportSummary(rRes.data);
        setActivityLogs(lRes.data);
      } catch (err) {
        console.error('Error loading admin dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [timeRange]);

  const COLORS = ['#FF3E00', '#0F0F0F', '#888888', '#CCCCCC', '#FF8800'];

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-2 border-[#0F0F0F] pb-6 gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
            EXECUTIVE COMMAND CENTER
          </span>
          <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mt-1">
            ADMINISTRATIVE DASHBOARD
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="p-2.5 bg-[#FFFFFF] border border-[#0F0F0F] text-xs font-bold uppercase tracking-wider"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="year">Full Year 2026</option>
          </select>
          <Link
            to="/reports"
            className="px-4 py-2.5 bg-[#0F0F0F] text-white text-xs font-black uppercase tracking-widest hover:bg-[#FF3E00] border border-[#0F0F0F]"
          >
            Export Audit
          </Link>
        </div>
      </div>

      {/* METRIC CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
              OCCUPANCY RATE
            </span>
            <div className="p-2 bg-[#0F0F0F] text-white">
              <BedDouble className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mt-2 text-[#0F0F0F]">
            {reportSummary?.occupancyRate || 0}%
          </div>
          <p className="text-[10px] font-bold text-[#FF3E00] uppercase tracking-wider mt-1">
            {reportSummary?.occupiedRooms || 0} / {reportSummary?.totalRooms || 0} Rooms Occupied
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
              TOTAL REVENUE
            </span>
            <div className="p-2 bg-[#FF3E00] text-white border border-[#0F0F0F]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mt-2 text-[#0F0F0F]">
            ${(reportSummary?.totalRevenue || 0).toLocaleString()}
          </div>
          <p className="text-[10px] font-bold text-[#0F0F0F]/60 uppercase tracking-wider mt-1">
            Invoiced Paid Operations
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
              ACTIVE BOOKINGS
            </span>
            <div className="p-2 bg-[#0F0F0F] text-white">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mt-2 text-[#0F0F0F]">
            {reportSummary?.activeReservations || 0}
          </div>
          <p className="text-[10px] font-bold text-[#FF3E00] uppercase tracking-wider mt-1">
            Confirmed &amp; Checked-In
          </p>
        </div>

        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#0F0F0F]/60">
              PENDING TASKS
            </span>
            <div className="p-2 bg-[#0F0F0F] text-white">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mt-2 text-[#0F0F0F]">
            {(reportSummary?.pendingHousekeeping || 0) + (reportSummary?.pendingMaintenance || 0)}
          </div>
          <p className="text-[10px] font-bold text-[#0F0F0F]/60 uppercase tracking-wider mt-1">
            {reportSummary?.pendingHousekeeping || 0} Housekeeping • {reportSummary?.pendingMaintenance || 0} Maint.
          </p>
        </div>
      </div>

      {/* QUICK OPERATIONS BAR */}
      <div className="p-6 bg-[#0F0F0F] text-white border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#FF3E00]">
        <div className="text-xs font-black uppercase tracking-[0.2em] text-[#FF3E00] mb-4">
          QUICK EXECUTIVE OPERATIONS
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/check-in"
            className="p-3 bg-[#FFFFFF] text-[#0F0F0F] font-bold text-xs uppercase tracking-wider hover:bg-[#FF3E00] hover:text-white transition-colors flex items-center justify-between border border-[#0F0F0F]"
          >
            <span className="flex items-center gap-2"><LogIn className="w-4 h-4" /> Guest Check-In</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
          <Link
            to="/check-out"
            className="p-3 bg-[#FFFFFF] text-[#0F0F0F] font-bold text-xs uppercase tracking-wider hover:bg-[#FF3E00] hover:text-white transition-colors flex items-center justify-between border border-[#0F0F0F]"
          >
            <span className="flex items-center gap-2"><LogOut className="w-4 h-4" /> Guest Check-Out</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
          <Link
            to="/reservations"
            className="p-3 bg-[#FFFFFF] text-[#0F0F0F] font-bold text-xs uppercase tracking-wider hover:bg-[#FF3E00] hover:text-white transition-colors flex items-center justify-between border border-[#0F0F0F]"
          >
            <span className="flex items-center gap-2"><CalendarCheck className="w-4 h-4" /> New Booking</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
          <Link
            to="/rooms"
            className="p-3 bg-[#FFFFFF] text-[#0F0F0F] font-bold text-xs uppercase tracking-wider hover:bg-[#FF3E00] hover:text-white transition-colors flex items-center justify-between border border-[#0F0F0F]"
          >
            <span className="flex items-center gap-2"><BedDouble className="w-4 h-4" /> Room Status</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* REVENUE & BOOKING TREND */}
        <div className="lg:col-span-2 p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#0F0F0F]">
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight">REVENUE &amp; BOOKING PERFORMANCE</h3>
              <p className="text-xs font-serif italic text-[#0F0F0F]/70">Financial trajectory and reservation trends</p>
            </div>
            <span className="text-[10px] font-black uppercase px-2 py-1 bg-[#FF3E00] text-white border border-[#0F0F0F]">
              LIVE DATA
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.trendData || []}>
                <XAxis dataKey="label" stroke="#0F0F0F" fontSize={10} tickLine={false} />
                <YAxis stroke="#0F0F0F" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F0F0F', color: '#FFFFFF', border: '1px solid #FF3E00' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#FF3E00" fill="#FF3E00" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ROOM STATUS BREAKDOWN */}
        <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F] flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-[#0F0F0F] mb-4">
              <h3 className="text-lg font-black uppercase tracking-tight">ROOM STATUS DISTRIBUTION</h3>
              <p className="text-xs font-serif italic text-[#0F0F0F]/70">Real-time inventory state</p>
            </div>

            <div className="h-56 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.roomStatusData || []}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {(analytics?.roomStatusData || []).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 border-t border-[#0F0F0F]/20 space-y-1">
            {(analytics?.roomStatusData || []).map((st, i) => (
              <div key={st.name} className="flex justify-between text-xs font-bold uppercase">
                <span className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 border border-[#0F0F0F]"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  ></span>
                  {st.name}
                </span>
                <span>{st.count} Rooms</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RECENT AUDIT LOGS TABLE */}
      <div className="p-6 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[6px_6px_0px_#0F0F0F]">
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#0F0F0F]">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#FF3E00]" />
            <h3 className="text-lg font-black uppercase tracking-tight">SYSTEM ACTIVITY AUDIT TRAIL</h3>
          </div>
          <Link to="/activity-logs" className="text-xs font-bold uppercase tracking-widest text-[#FF3E00] underline">
            View All Audit Logs &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-[#0F0F0F] bg-[#F9F9F7] font-black uppercase tracking-wider">
                <th className="p-3">Timestamp</th>
                <th className="p-3">User</th>
                <th className="p-3">Action</th>
                <th className="p-3">Module</th>
                <th className="p-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {activityLogs.map((log) => (
                <tr key={log._id} className="border-b border-[#0F0F0F]/20 hover:bg-[#F9F9F7]">
                  <td className="p-3 font-mono text-[11px]">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                  </td>
                  <td className="p-3 font-bold uppercase">{log.user?.name || 'System'}</td>
                  <td className="p-3 font-extrabold text-[#FF3E00] uppercase">{log.action}</td>
                  <td className="p-3 uppercase">
                    <span className="px-2 py-0.5 bg-[#0F0F0F] text-white text-[9px] font-bold">
                      {log.module}
                    </span>
                  </td>
                  <td className="p-3 font-serif italic text-[#0F0F0F]/80">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
