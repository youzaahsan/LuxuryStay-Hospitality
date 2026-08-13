import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto p-4 border-2 border-[#0F0F0F] shadow-[4px_4px_0px_#0F0F0F] flex items-start gap-3 transition-all ${
            t.type === 'success'
              ? 'bg-[#FFFFFF] text-[#0F0F0F]'
              : t.type === 'error'
              ? 'bg-[#FF3E00] text-white'
              : 'bg-[#F9F9F7] text-[#0F0F0F]'
          }`}
        >
          {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#FF3E00] shrink-0 mt-0.5" />}
          {t.type === 'error' && <AlertCircle className="w-5 h-5 text-white shrink-0 mt-0.5" />}
          {t.type === 'info' && <Info className="w-5 h-5 text-[#0F0F0F] shrink-0 mt-0.5" />}

          <div className="flex-1 text-xs font-bold uppercase tracking-wider">{t.text}</div>

          <button
            onClick={() => onDismiss(t.id)}
            className="p-1 opacity-70 hover:opacity-100 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
