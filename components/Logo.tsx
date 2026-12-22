export default function Logo({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
      <defs>
        <linearGradient id="ainpzr-aurora" x1="7" y1="40" x2="40" y2="7" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" /><stop offset=".5" stopColor="#EC4899" /><stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path d="M7 40 21.7 8h4.6L41 40h-7.8L24 18.8 14.8 40H7Z" fill="url(#ainpzr-aurora)" />
      <path d="M16.5 31.5h15" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <path d="M33.5 18.5h8M37.5 14.5v8" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 6v36" stroke="white" strokeOpacity=".12" strokeWidth=".7" />
    </svg>
  );
}
