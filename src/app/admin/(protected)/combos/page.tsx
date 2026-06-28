import { createClient } from "@/lib/supabase-server";
import Link from "next/link";
import Image from "next/image";
import { Plus, ImageOff } from "lucide-react";
import ComboRowActions from "@/components/admin/ComboRowActions";

export const dynamic = "force-dynamic";

export default async function CombosPage() {
  const supabase = await createClient();
  const { data: combos } = await supabase
    .from("combos")
    .select(`*, combo_products(quantity, product:products(name))`)
    .order("sort_order");

  type ComboRow = {
    id: string;
    name: string;
    price: number;
    image_url: string | null;
    is_available: boolean;
    combo_products: { quantity: number; product: { name: string } }[];
  };

  const typedCombos = (combos ?? []) as unknown as ComboRow[];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink">
            Combos y promos
          </h1>
          <p className="text-ink/60">
            Agrupá productos para ofrecer combos especiales.
          </p>
        </div>
        <Link
          href="/admin/combos/nuevo"
          className="bg-coffee hover:bg-coffee-dark text-white font-semibold rounded-full px-5 py-2.5 flex items-center gap-2 transition shrink-0"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Nuevo combo</span>
        </Link>
      </div>

      {typedCombos.length === 0 ? (
        <p className="text-ink/50 text-center py-16">
          Todavía no creaste ningún combo.
        </p>
      ) : (
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm">
          {typedCombos.map((combo) => (
            <div
              key={combo.id}
              className="flex items-center gap-4 p-4 border-b border-ink/5 last:border-0 hover:bg-cream/60 transition"
            >
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-coffee/10 shrink-0">
                {combo.image_url ? (
                  <Image
                    src={combo.image_url}
                    alt={combo.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-coffee/30">
                    <ImageOff size={18} />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink truncate">{combo.name}</p>
                <p className="text-xs text-ink/50 truncate">
                  {combo.combo_products?.length ?? 0} productos · $
                  {combo.price.toLocaleString("es-AR")}
                </p>
              </div>

              {!combo.is_available && (
                <span className="text-xs font-medium bg-ink/10 text-ink/50 rounded-full px-2.5 py-1 shrink-0">
                  Oculto
                </span>
              )}

              <ComboRowActions comboId={combo.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
