/** The iPhone status bar, sized for a `Phone` screen. It keeps its order in Arabic, like the real one. */
export function StatusBar({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden dir="ltr" className={`pointer-events-none absolute inset-x-0 top-[5.1cqw] z-20 flex h-[5.6cqw] items-center justify-between pl-[12.6cqw] pr-[8cqw] ${className}`}>
      <span className="font-sans text-[4.3cqw] font-semibold leading-none">9:41</span>
      <svg viewBox="0 0 78 14" fill="currentColor" className="w-[20.5cqw]">
        <rect x="0" y="8.6" width="3.2" height="4.4" rx="1" /><rect x="5" y="6.2" width="3.2" height="6.8" rx="1" /><rect x="10" y="3.6" width="3.2" height="9.4" rx="1" /><rect x="15" y="1" width="3.2" height="12" rx="1" />
        <path d="M33 1.6c2.7 0 5.2 1 7.1 2.9l1.3-1.4A12 12 0 0 0 33-.3a12 12 0 0 0-8.4 3.4l1.3 1.4A10.2 10.2 0 0 1 33 1.6Zm0 4.4c1.5 0 2.9.6 3.9 1.6l1.4-1.4A7.6 7.6 0 0 0 33 4a7.6 7.6 0 0 0-5.3 2.2l1.4 1.4c1-1 2.4-1.6 3.9-1.6Zm0 7 2.6-2.7a3.7 3.7 0 0 0-5.2 0L33 13Z" />
        <rect x="48.6" y="1.1" width="23.8" height="11.8" rx="3.6" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="50.3" y="2.8" width="20.4" height="8.4" rx="2.1" /><path d="M74 5v4c.9-.3 1.5-1.1 1.5-2S74.9 5.3 74 5Z" opacity=".5" />
      </svg>
    </div>
  );
}
