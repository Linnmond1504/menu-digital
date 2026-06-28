"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { LayoutGrid, UtensilsCrossed, Sparkles, LogOut } from "lucide-react";

const links = [
  { href: "/admin", label: "Resumen", icon: LayoutGrid },
  { href: "/admin/productos", label: "Productos", icon: UtensilsCrossed },
  { href: "/admin/combos", label: "Combos y promos", icon: Sparkles },
];

export default function AdminSidebar({
  userEmail,
}: {
  userEmail: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="md:w-64 bg-forest text-white flex flex-col md:min-h-screen">
      <div className="p-6">
        <h2 className="font-extrabold text-xl tracking-tight">Panel del Menú</h2>
        {userEmail && (
          <p className="text-mint-light text-xs mt-1 truncate">{userEmail}</p>
        )}
      </div>

      <nav className="flex-1 px-3 space-y-1 flex flex-row md:flex-col overflow-x-auto md:overflow-visible">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium whitespace-nowrap transition ${
                active
                  ? "bg-mint text-forest"
                  : "text-white/80 hover:bg-white/10"
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
