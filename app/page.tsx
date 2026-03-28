import { redirect } from "next/navigation";
import { LandingMarketing } from "@/components/landing-marketing";
import { isMockMode } from "@/lib/config";
import { getMockUser } from "@/lib/mock/session";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

export default async function HomePage() {
  if (isMockMode()) {
    const user = await getMockUser();
    if (user) {
      redirect("/dashboard");
    }
  } else if (getSupabaseUrl() && getSupabaseAnonKey()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      redirect("/dashboard");
    }
  }

  return <LandingMarketing />;
}
