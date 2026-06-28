import { createClient } from "@/lib/supabase-server";
import ComboForm from "@/components/admin/ComboForm";
import { notFound } from "next/navigation";
import type { Combo, Product } from "@/types";

export default async function EditarComboPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: combo }, { data: products }] = await Promise.all([
    supabase
      .from("combos")
      .select(`*, combo_products(quantity, product:products(*))`)
      .eq("id", id)
      .single(),
    supabase.from("products").select("*").order("name"),
  ]);

  if (!combo) notFound();

  const rawComboProducts = combo.combo_products as unknown as {
    quantity: number;
    product: Product;
  }[];

  const comboWithProducts: Combo = {
    id: combo.id,
    name: combo.name,
    description: combo.description,
    price: combo.price,
    image_url: combo.image_url,
    is_available: combo.is_available,
    sort_order: combo.sort_order,
    created_at: combo.created_at,
    updated_at: combo.updated_at,
    products:
      rawComboProducts?.map((cp) => ({
        product: cp.product,
        quantity: cp.quantity,
      })) ?? [],
  };

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-ink mb-1">
        Editar combo
      </h1>
      <p className="text-ink/60 mb-6">Actualizá los datos de esta promo.</p>
      <ComboForm products={products ?? []} combo={comboWithProducts} />
    </div>
  );
}
