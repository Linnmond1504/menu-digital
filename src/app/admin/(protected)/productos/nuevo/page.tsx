import { createClient } from "@/lib/supabase-server";
import ProductForm from "@/components/admin/ProductForm";

export default async function NuevoProductoPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: tags }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("tags").select("*").order("name"),
  ]);

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-ink mb-1">
        Nuevo producto
      </h1>
      <p className="text-ink/60 mb-6">
        Completá los datos para agregarlo al menú.
      </p>
      <ProductForm categories={categories ?? []} tags={tags ?? []} />
    </div>
  );
}
