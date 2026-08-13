import React, { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'lg',
}) => {
  if (!isOpen) return null;

  const widthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0F0F0F]/60 backdrop-blur-xs" onClick={onClose} />
      <div
        className={`relative w-full ${widthClasses[maxWidth]} bg-[#F9F9F7] border-2 border-[#0F0F0F] shadow-[8px_8px_0px_#0F0F0F] max-h-[90vh] flex flex-col z-10 animate-in fade-in zoom-in-95 duration-150`}
      >
        <div className="p-6 border-b border-[#0F0F0F] bg-[#FFFFFF] flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black uppercase tracking-tighter text-[#0F0F0F]">{title}</h3>
            {subtitle && <p className="text-xs font-serif italic text-[#0F0F0F]/70 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 border border-[#0F0F0F] hover:bg-[#FF3E00] hover:text-white hover:border-[#FF3E00] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};
