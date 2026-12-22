import { createClient } from "@supabase/supabase-js";

export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
  return createClient(url, key, { auth: { persistSession: false } });
}

type DbError = { message: string } | null;

// Fail loudly instead of showing an empty page or a false "saved".
export async function must<R extends { data: unknown; error: DbError }>(q: PromiseLike<R>): Promise<Extract<R, { error: null }>["data"]> {
  const { data, error } = await q;
  if (error) throw new Error(`Database error: ${error.message}`);
  return data as Extract<R, { error: null }>["data"];
}

// Supabase returns at most 1000 rows per request, so read page by page.
export async function all<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: DbError }>): Promise<T[]> {
  const out: T[] = [];
  for (;;) {
    const { data, error } = await page(out.length, out.length + 999);
    if (error) throw new Error(`Database error: ${error.message}`);
    out.push(...(data || []));
    if ((data || []).length < 1000) return out;
  }
}
