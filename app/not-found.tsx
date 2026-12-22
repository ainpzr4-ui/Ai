import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="glass mx-auto max-w-xl rounded-3xl p-8 text-center">
      <p className="aurora-text text-6xl font-bold">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-text">Page not found</h1>
      <p className="mt-3 text-sm text-muted">This route is outside the current Ainpzr workspace.</p>
      <Link href="/" className="btn-primary mt-6">Return home</Link>
    </section>
  );
}
