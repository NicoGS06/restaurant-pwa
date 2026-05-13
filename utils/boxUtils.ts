import { supabase } from "@/utils/supabase";

export async function isBoxOpen(): Promise<boolean> {
  const { data, error } = await supabase
    .from("daily_sessions")
    .select("status")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Error al consultar caja:", error.message);
    return false;
  }

  return data?.status === "open";
}
