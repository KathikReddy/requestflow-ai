
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RequestDashboard from "@/components/dashboard/request-dashboard";
import type { Profile } from "@/types";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at")
    .eq("id", user.id)
    .single();

  if (
    error ||
    !profile ||
    !["Creator", "Reviewer"].includes(profile.role)
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            Workspace unavailable
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Your account profile could not be loaded.
            Please contact the workspace administrator.
          </p>

          <form
            action={async () => {
              "use server";

              const client = await createClient();
              await client.auth.signOut({ scope: "local" });
              redirect("/login");
            }}
          >
            <button
              type="submit"
              className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Return to sign in
            </button>
          </form>
        </div>
      </main>
    );
  }

  return <RequestDashboard profile={profile as Profile} />;
}
