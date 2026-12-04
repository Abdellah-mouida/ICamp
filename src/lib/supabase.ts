import { createBrowserClient, createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const TEAM_PHOTOS_BUCKET = "team-photos";
export const MAX_TEAM_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_TEAM_PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

function getSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined;
}

function getSupabasePublishableKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    undefined
  );
}

function getSupabaseSecretKey(): string | undefined {
  return (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    undefined
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabasePublishableKey());
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseSecretKey());
}

function getPublicConfig(): { url: string; publishableKey: string } {
  const url = getSupabaseUrl();
  const publishableKey = getSupabasePublishableKey();

  if (!url || !publishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  return { url, publishableKey };
}

/**
 * Browser-safe Supabase client (uses public publishable key only).
 */
export function createSupabaseBrowserClient(): SupabaseClient {
  const { url, publishableKey } = getPublicConfig();
  return createBrowserClient(url, publishableKey);
}

/**
 * Server Component / Route Handler Supabase client bound to Next.js request cookies.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  if (typeof window !== "undefined") {
    throw new Error("createSupabaseServerClient must only be called on the server.");
  }

  const { url, publishableKey } = getPublicConfig();
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called inside a Server Component where setting cookies is a no-op.
        }
      },
    },
  });
}

/**
 * Server-only admin client using SUPABASE_SECRET_KEY (or legacy SUPABASE_SERVICE_ROLE_KEY).
 * Required when bypassing Storage RLS on the server for `team-photos` uploads/deletions.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error("createSupabaseAdminClient must never be called in the browser.");
  }

  const url = getSupabaseUrl();
  const secretKey = getSupabaseSecretKey();

  if (!url || !secretKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Server-only storage client for team-photo uploads: prefers the admin secret key when
 * configured, and falls back to the publishable key (if bucket policies permit it).
 */
export function createSupabaseStorageServerClient(): SupabaseClient {
  if (typeof window !== "undefined") {
    throw new Error(
      "createSupabaseStorageServerClient must only be called on the server.",
    );
  }

  if (isSupabaseAdminConfigured()) {
    return createSupabaseAdminClient();
  }

  const { url, publishableKey } = getPublicConfig();
  return createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
