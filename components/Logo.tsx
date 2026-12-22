export default function Logo({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
      <path d="M7 39 21.8 8h4.4L41 39h-7.5L24 19.2 14.5 39H7Z" fill="currentColor" />
      <path d="M16.5 31h15" stroke="#07111d" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M33 18.5h8M37 14.5v8" stroke="#07111d" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
