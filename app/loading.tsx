export default function LoadingPage() {
  return (
    <div className="mx-auto max-w-5xl" role="status" aria-label="Loading workspace">
      <div className="skeleton h-10 w-64" />
      <div className="skeleton mt-4 h-4 w-96 max-w-full" />
      <div className="glass mt-8 rounded-2xl p-6"><div className="skeleton h-36 w-full"/><div className="mt-4 flex gap-3"><div className="skeleton h-11 w-32"/><div className="skeleton h-11 w-28"/></div></div>
    </div>
  );
}
