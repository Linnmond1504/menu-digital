import { createClient } from "@/lib/supabase-server";
import Link from "next/link";
import Image from "next/image";
import { Plus, ImageOff } from "lucide-react";
import ProductRowActions from "@/components/admin/ProductRowActions";

export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select(`*, category:categories(*)`)
    .order("sort_order");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink">
            Productos
          </h1>
          <p className="text-ink/60">
            Todo lo que aparece en el menú digital.
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="bg-mint hover:bg-mint-light text-white font-semibold rounded-full px-5 py-2.5 flex items-center gap-2 transition shrink-0"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Nuevo producto</span>
        </Link>
      </div>

      {!products || products.length === 0 ? (
        <p className="text-ink/50 text-center py-16">
          Todavía no cargaste ningún producto.
        </p>
      ) : (
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-4 p-4 border-b border-ink/5 last:border-0 hover:bg-cream/60 transition"
            >
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-mint-light/30 shrink-0">
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-forest/30">
                    <ImageOff size={18} />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink truncate">
                  {product.name}
                </p>
                <p className="text-xs text-ink/50 truncate">
                  {product.category?.name ?? "Sin categoría"} · $
                  {product.price.toLocaleString("es-AR")}
                </p>
              </div>

              {!product.is_available && (
                <span className="text-xs font-medium bg-ink/10 text-ink/50 rounded-full px-2.5 py-1 shrink-0">
                  Oculto
                </span>
              )}

              <ProductRowActions productId={product.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
