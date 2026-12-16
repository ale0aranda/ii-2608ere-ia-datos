import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";

function isValidProjectUrl(value: string) {
  try {
    const url = new URL(value);
    const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (
      url.pathname === "/" &&
      (url.protocol === "https:" || (isLocal && url.protocol === "http:"))
    );
  } catch {
    return false;
  }
}

export const supabaseConfigurationMessage =
  !supabaseUrl || !supabaseAnonKey
    ? "Falta configurar la URL y la clave pública de Supabase en .env.local."
    : !isValidProjectUrl(supabaseUrl)
      ? "La URL de Supabase no es válida. Revisa VITE_SUPABASE_URL."
      : "";

export const supabase =
  supabaseConfigurationMessage === ""
    ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      })
    : null;
