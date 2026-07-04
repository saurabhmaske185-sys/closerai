export function Logo({ className = "", showText = true }: { className?: string, showText?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] overflow-hidden shrink-0">
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent"></div>
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white z-10 relative">
          <path d="M16 6.5A7.5 7.5 0 1 0 16 17.5" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"/>
          <circle cx="16" cy="12" r="2.5" fill="currentColor" />
        </svg>
      </div>
      {showText && (
        <span className="font-bold tracking-tight text-white text-xl">
          Closer<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">AI</span>
        </span>
      )}
    </div>
  );
}
