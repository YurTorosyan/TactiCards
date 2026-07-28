import { X } from 'lucide-react';

export default function FullDetailsOverlay({ isOpen, title, details, onClose }) {
  return (
    <div className={`absolute inset-0 z-50 flex flex-col justify-end transition-all duration-300 ${
      isOpen ? 'pointer-events-auto' : 'pointer-events-none'
    }`}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`relative bg-zinc-900/90 backdrop-blur-md border-t border-zinc-800 rounded-t-3xl p-6 max-h-[75%] overflow-y-auto transition-transform duration-300 transform ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white transition">
          <X size={24} />
        </button>
        <h3 className="text-xl font-bold text-white mb-3 pr-8">{title}</h3>
        <p className="text-gray-300 leading-relaxed">{details}</p>
      </div>
    </div>
  );
}