// Titik masuk fungsi server. Logikanya ada di handler.ts supaya bisa diuji di laptop.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { handleAccountRequest } from "./handler.ts";

// Kunci rahasia disediakan otomatis oleh Supabase, tidak pernah ditulis di kode.
const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
const secretKey = secretKeys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve((request) => handleAccountRequest(request, admin));
