import { createClient } from "@/lib/supabase-server";
import Link from "next/link";
import { UtensilsCrossed, Sparkles, EyeOff } from "lucide-react";

export default async function AdminHomePage() {
  const supabase = await createClient();

  const [{ count: totalProducts }, { count: hiddenProducts }, { count: totalCombos }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("is_available", false),
      supabase.from("combos").select("*", { count: "exact", head: true }),
    ]);

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-ink mb-1">
        Hola 👋
      </h1>
      <p className="text-ink/60 mb-8">
        Acá podés administrar todo lo que aparece en el menú digital.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard
          icon={UtensilsCrossed}
          label="Productos cargados"
          value={totalProducts ?? 0}
          color="mint"
        />
        <StatCard
          icon={EyeOff}
          label="Productos ocultos"
          value={hiddenProducts ?? 0}
          color="coffee"
        />
        <StatCard
          icon={Sparkles}
          label="Combos activos"
          value={totalCombos ?? 0}
          color="forest"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/admin/productos/nuevo"
          className="rounded-3xl bg-mint text-white p-6 font-semibold hover:bg-mint-light transition flex items-center gap-3"
        >
          <UtensilsCrossed size={22} />
          Agregar un producto nuevo
        </Link>
        <Link
          href="/admin/combos/nuevo"
          className="rounded-3xl bg-coffee text-white p-6 font-semibold hover:bg-coffee-dark transition flex items-center gap-3"
        >
          <Sparkles size={22} />
          Crear un combo o promo
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: "mint" | "coffee" | "forest";
}) {
  const colorMap = {
    mint: "bg-mint-light/30 text-forest",
    coffee: "bg-coffee/10 text-coffee",
    forest: "bg-forest/10 text-forest",
  };

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorMap[color]}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-bold text-ink">{value}</p>
        <p className="text-sm text-ink/60">{label}</p>
      </div>
    </div>
  );
}
