import { createClient } from "@/lib/supabase-server";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-cream">
      <AdminSidebar userEmail={data.user?.email ?? null} />
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
