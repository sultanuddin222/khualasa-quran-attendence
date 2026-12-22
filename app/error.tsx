"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="card">
      <h1>Something went wrong</h1>
      <p>Nothing was saved. If this keeps happening, check that the latest SQL file was run in Supabase and that the Vercel environment variables are set.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
