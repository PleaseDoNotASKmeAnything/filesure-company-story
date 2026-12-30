"use client";

export default function ErrorBoundary({ reset }: { error: Error; reset: () => void }) {
  return <main className="page-shell error-state" role="alert">
    <h1>Unable to display the company story</h1>
    <p>An unexpected problem occurred while rendering this page.</p>
    <button className="outline-action mt-4" type="button" onClick={reset}>Try again</button>
  </main>;
}
