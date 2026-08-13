import React from 'react';
import { SystemNotification } from '../types';
import { api } from '../services/api';
import { Bell, X, Check, Clock, AlertTriangle } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: SystemNotification[];
  onMarkRead?: (id: string) => void;
  refreshNotifications?: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkRead,
  refreshNotifications,
}) => {
  if (!isOpen) return null;

  const safeList = Array.isArray(notifications) ? notifications : [];

  const handleMarkAsRead = async (id: string) => {
    try {
      if (onMarkRead) {
        onMarkRead(id);
      } else {
        await api.markNotificationRead(id);
        if (refreshNotifications) refreshNotifications();
      }
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#0F0F0F]/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#F9F9F7] border-l-2 border-[#0F0F0F] h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
        <div className="p-6 border-b border-[#0F0F0F] bg-[#FFFFFF] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#0F0F0F] text-white">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black uppercase tracking-tight">SYSTEM ALERTS</h3>
              <p className="text-xs text-[#FF3E00] font-bold uppercase tracking-widest">
                {safeList.filter((n) => !n.isRead).length} Unread Notifications
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 border border-[#0F0F0F] hover:bg-[#0F0F0F] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {safeList.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-[#0F0F0F] bg-[#FFFFFF]">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-bold uppercase tracking-widest opacity-60">No notification logs</p>
            </div>
          ) : (
            safeList.map((n) => (
              <div
                key={n._id}
                className={`p-4 border border-[#0F0F0F] transition-all relative ${
                  n.isRead ? 'bg-[#FFFFFF] opacity-80' : 'bg-[#FFFFFF] shadow-[3px_3px_0px_#0F0F0F]'
                }`}
              >
                {!n.isRead && (
                  <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-[#FF3E00] border border-[#0F0F0F]"></span>
                )}
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 bg-[#0F0F0F] text-white">
                    {n.type}
                  </span>
                  <span className="text-[10px] font-bold text-[#0F0F0F]/60">
                    {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <h4 className="text-xs font-black uppercase tracking-tight text-[#0F0F0F] mt-1">{n.title}</h4>
                <p className="text-xs text-[#0F0F0F]/80 mt-1 font-serif">{n.message}</p>

                {!n.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(n._id)}
                    className="mt-3 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#FF3E00] hover:underline"
                  >
                    <Check className="w-3 h-3" /> Mark Read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
