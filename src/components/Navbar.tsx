import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { SystemNotification } from '../types';
import { Bell, User as UserIcon, LogOut, Sparkles, Building2, Shield, ArrowRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  toggleSidebar?: () => void;
  unreadCount?: number;
  openNotifications?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ toggleSidebar, unreadCount = 0, openNotifications }) => {
  const { user, logout, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  const roles = [
    { id: 'ADMIN', label: 'Admin', icon: Shield, email: 'admin@luxurystay.com' },
    { id: 'MANAGER', label: 'Manager', icon: Building2, email: 'manager@luxurystay.com' },
    { id: 'RECEPTIONIST', label: 'Front Desk', icon: UserIcon, email: 'receptionist@luxurystay.com' },
    { id: 'HOUSEKEEPING', label: 'Housekeeping', icon: Sparkles, email: 'housekeeping@luxurystay.com' },
    { id: 'GUEST', label: 'Guest', icon: UserIcon, email: 'guest@luxurystay.com' },
  ];

  return (
    <header className="h-20 w-full border-b border-[#0F0F0F] bg-[#F9F9F7] flex items-center justify-between px-6 lg:px-12 z-30 sticky top-0 select-none">
      <div className="flex items-center gap-6">
        {toggleSidebar && (
          <button
            onClick={toggleSidebar}
            className="p-2 border border-[#0F0F0F] hover:bg-[#0F0F0F] hover:text-white transition-colors lg:hidden"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-[#0F0F0F] text-white flex items-center justify-center font-black text-xl tracking-tighter group-hover:bg-[#FF3E00] transition-colors">
            LS
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tighter uppercase leading-none">LUXURYSTAY</span>
            <span className="text-[9px] font-bold tracking-[0.25em] text-[#FF3E00] uppercase mt-0.5">HOSPITALITY / 02</span>
          </div>
        </Link>
      </div>

      <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest">
        <Link
          to="/"
          className={`pb-1 transition-all ${
            location.pathname === '/' ? 'border-b-2 border-[#0F0F0F] text-[#0F0F0F]' : 'opacity-60 hover:opacity-100'
          }`}
        >
          Overview
        </Link>
        <Link
          to="/rooms-catalog"
          className={`pb-1 transition-all ${
            location.pathname === '/rooms-catalog' ? 'border-b-2 border-[#0F0F0F] text-[#0F0F0F]' : 'opacity-60 hover:opacity-100'
          }`}
        >
          Suites
        </Link>

        {user && (
          <Link
            to={
              user.role === 'ADMIN'
                ? '/admin'
                : user.role === 'MANAGER'
                ? '/manager'
                : user.role === 'RECEPTIONIST'
                ? '/reception'
                : user.role === 'HOUSEKEEPING'
                ? '/housekeeping-dashboard'
                : '/guest-portal'
            }
            className={`pb-1 transition-all ${
              location.pathname.startsWith('/admin') ||
              location.pathname.startsWith('/manager') ||
              location.pathname.startsWith('/reception') ||
              location.pathname.startsWith('/housekeeping') ||
              location.pathname.startsWith('/guest')
                ? 'border-b-2 border-[#FF3E00] text-[#FF3E00]'
                : 'opacity-60 hover:opacity-100'
            }`}
          >
            Dashboard
          </Link>
        )}
      </nav>

      <div className="flex items-center gap-4">
        {/* Demo Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-[#0F0F0F] text-[11px] font-bold uppercase tracking-wider hover:bg-[#0F0F0F] hover:text-white transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[#FF3E00] animate-pulse"></span>
            Role: <span className="underline">{user ? user.role : 'Public Guest'}</span>
          </button>

          {showRoleSwitcher && (
            <div className="absolute right-0 mt-2 w-56 bg-[#FFFFFF] border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] p-2 z-50">
              <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#FF3E00] border-b border-[#0F0F0F]/20 mb-2">
                Switch Demo Persona
              </div>
              <div className="flex flex-col gap-1">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      switchDemoRole(r.id);
                      setShowRoleSwitcher(false);
                    }}
                    className={`flex items-center justify-between px-2 py-1.5 text-xs font-bold uppercase tracking-wider text-left transition-colors ${
                      user?.role === r.id ? 'bg-[#0F0F0F] text-white' : 'hover:bg-[#F9F9F7]'
                    }`}
                  >
                    <span>{r.label}</span>
                    <span className="text-[9px] opacity-60 font-mono">{r.id}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        {user && openNotifications && (
          <button
            onClick={openNotifications}
            className="relative p-2 border border-[#0F0F0F] hover:bg-[#0F0F0F] hover:text-white transition-colors"
            title="System Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#FF3E00] text-white font-black text-[10px] w-5 h-5 flex items-center justify-center border border-[#0F0F0F]">
                {unreadCount}
              </span>
            )}
          </button>
        )}

        {/* User Account / Login */}
        {user ? (
          <div className="flex items-center gap-3">
            <div className="hidden xl:flex flex-col text-right">
              <span className="text-xs font-black tracking-tight">{user.name}</span>
              <span className="text-[10px] font-semibold text-[#FF3E00] uppercase tracking-wider">{user.role}</span>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="p-2 border border-[#0F0F0F] hover:bg-[#FF3E00] hover:border-[#FF3E00] hover:text-white transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="px-4 py-2 bg-[#0F0F0F] text-white text-xs font-extrabold uppercase tracking-widest border border-[#0F0F0F] hover:bg-[#FF3E00] hover:border-[#FF3E00] transition-colors flex items-center gap-2"
          >
            Sign In <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </header>
  );
};
