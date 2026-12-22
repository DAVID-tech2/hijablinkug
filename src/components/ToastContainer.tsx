import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-24 right-4 z-[70] flex flex-col gap-2 max-w-xs w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-xl border-l-4 border-[#0EA5E9] flex items-center gap-2.5 text-xs font-medium animate-fade-up"
        >
          {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />}
          {t.type === 'info' && <Info className="w-4 h-4 text-sky-300 shrink-0" />}
          {t.type === 'error' && <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />}
          <span>{t.title}</span>
        </div>
      ))}
    </div>
  );
};
