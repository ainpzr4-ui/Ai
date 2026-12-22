"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section role="alert" className="glass mx-auto max-w-xl rounded-2xl p-6 text-center">
        <h1 className="text-xl font-semibold text-text">This workspace could not load</h1>
        <p className="mt-2 text-sm text-muted">Your local data is safe. Refresh and try again.</p>
        <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-5">Reload page</button>
      </section>
    );
  }
}
