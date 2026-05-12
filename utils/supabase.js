import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log("Supabase URL:", supabaseUrl);
console.log("Supabase Key:", supabaseAnonKey ? "Definida" : "No definida");

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "supabaseUrl o supabaseAnonKey no están definidos en el archivo .env.local",
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
