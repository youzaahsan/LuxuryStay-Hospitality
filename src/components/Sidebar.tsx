import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CalendarCheck,
  LogIn,
  LogOut,
  BedDouble,
  Users,
  UserCheck,
  FileText,
  ConciergeBell,
  Sparkles,
  Wrench,
  MessageSquareQuote,
  BarChart3,
  TrendingUp,
  Settings,
  History,
  X,
  Building,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const adminLinks = [
    { to: '/admin', label: 'Admin Executive Hub', icon: LayoutDashboard },
    { to: '/check-in', label: 'Guest Check-In', icon: LogIn },
    { to: '/check-out', label: 'Guest Check-Out', icon: LogOut },
    { to: '/reservations', label: 'Reservations', icon: CalendarCheck },
    { to: '/rooms', label: 'Rooms & Types', icon: BedDouble },
    { to: '/staff', label: 'Staff Roster', icon: Users },
    { to: '/guests', label: 'Guest Directory', icon: UserCheck },
    { to: '/invoices', label: 'Invoices & Ledger', icon: FileText },
    { to: '/services', label: 'Hotel Services', icon: ConciergeBell },
    { to: '/housekeeping-board', label: 'Housekeeping', icon: Sparkles },
    { to: '/maintenance-board', label: 'Maintenance', icon: Wrench },
    { to: '/feedback-management', label: 'Guest Feedback', icon: MessageSquareQuote },
    { to: '/reports', label: 'Financial Reports', icon: BarChart3 },
    { to: '/analytics', label: 'Interactive Analytics', icon: TrendingUp },
    { to: '/settings', label: 'Hotel Configuration', icon: Settings },
    { to: '/activity-logs', label: 'Audit Trail Logs', icon: History },
  ];

  const managerLinks = [
    { to: '/manager', label: 'Manager Overview', icon: LayoutDashboard },
    { to: '/check-in', label: 'Guest Check-In', icon: LogIn },
    { to: '/check-out', label: 'Guest Check-Out', icon: LogOut },
    { to: '/reservations', label: 'Reservations', icon: CalendarCheck },
    { to: '/rooms', label: 'Rooms Inventory', icon: BedDouble },
    { to: '/guests', label: 'Guest Directory', icon: UserCheck },
    { to: '/invoices', label: 'Invoices & Billing', icon: FileText },
    { to: '/services', label: 'Services Catalog', icon: ConciergeBell },
    { to: '/housekeeping-board', label: 'Housekeeping', icon: Sparkles },
    { to: '/maintenance-board', label: 'Maintenance', icon: Wrench },
    { to: '/feedback-management', label: 'Guest Reviews', icon: MessageSquareQuote },
    { to: '/reports', label: 'Operations Reports', icon: BarChart3 },
    { to: '/analytics', label: 'Analytics', icon: TrendingUp },
  ];

  const receptionistLinks = [
    { to: '/reception', label: 'Front Desk Hub', icon: LayoutDashboard },
    { to: '/check-in', label: 'Express Check-In', icon: LogIn },
    { to: '/check-out', label: 'Express Check-Out', icon: LogOut },
    { to: '/reservations', label: 'Reservations', icon: CalendarCheck },
    { to: '/rooms', label: 'Room Availability', icon: BedDouble },
    { to: '/guests', label: 'Guest Directory', icon: UserCheck },
    { to: '/invoices', label: 'Invoices & Payments', icon: FileText },
    { to: '/services', label: 'Order Guest Service', icon: ConciergeBell },
    { to: '/housekeeping-board', label: 'Housekeeping Requests', icon: Sparkles },
  ];

  const housekeepingLinks = [
    { to: '/housekeeping-dashboard', label: 'My Cleaning Duty', icon: LayoutDashboard },
    { to: '/housekeeping-board', label: 'Room Housekeeping Board', icon: Sparkles },
    { to: '/maintenance-board', label: 'Report Room Issue', icon: Wrench },
  ];

  const guestLinks = [
    { to: '/guest-portal', label: 'My Guest Dashboard', icon: LayoutDashboard },
    { to: '/reservations', label: 'My Bookings', icon: CalendarCheck },
    { to: '/services', label: 'Request Room Service', icon: ConciergeBell },
    { to: '/invoices', label: 'My Billing Invoices', icon: FileText },
    { to: '/feedback-management', label: 'Submit Stay Feedback', icon: MessageSquareQuote },
  ];

  let links = guestLinks;
  if (role === 'ADMIN') links = adminLinks;
  if (role === 'MANAGER') links = managerLinks;
  if (role === 'RECEPTIONIST') links = receptionistLinks;
  if (role === 'HOUSEKEEPING') links = housekeepingLinks;

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-[#0F0F0F]/60 z-40 lg:hidden backdrop-blur-xs"
        />
      )}

      <aside
        className={`fixed lg:sticky top-[80px] left-0 h-[calc(100vh-80px)] w-64 bg-[#F9F9F7] border-r border-[#0F0F0F] flex flex-col justify-between z-40 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto p-4 custom-scrollbar">
          <div className="flex items-center justify-between pb-3 border-b border-[#0F0F0F] mb-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#FF3E00]">
                ROLE: {role}
              </span>
              <span className="text-xs font-black uppercase tracking-tight text-[#0F0F0F]">NAVIGATION MENU</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 border border-[#0F0F0F] hover:bg-[#0F0F0F] hover:text-white lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => onClose()}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition-all border ${
                      isActive
                        ? 'bg-[#0F0F0F] text-white border-[#0F0F0F] shadow-[2px_2px_0px_#FF3E00]'
                        : 'border-transparent text-[#0F0F0F] hover:bg-[#0F0F0F]/10 hover:border-[#0F0F0F]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#0F0F0F] bg-[#FFFFFF] flex flex-col gap-1">
          <div className="text-[9px] font-black uppercase tracking-widest text-[#0F0F0F]">
            LUXURYSTAY CORE / V2.4
          </div>
          <div className="text-[10px] font-serif italic text-[#0F0F0F]/70">
            Precision Hospitality Management
          </div>
        </div>
      </aside>
    </>
  );
};
