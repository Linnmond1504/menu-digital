import { createClient } from "@/lib/supabase-server";
import ProductForm from "@/components/admin/ProductForm";
import { notFound } from "next/navigation";
import type { Product, Tag } from "@/types";

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [
    { data: product },
    { data: categories },
    { data: tags },
  ] = await Promise.all([
    supabase
      .from("products")
      .select(`*, product_tags(tag:tags(*))`)
      .eq("id", id)
      .single(),
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("tags").select("*").order("name"),
  ]);

  if (!product) notFound();

  const rawProductTags = product.product_tags as unknown as { tag: Tag }[];

  const productWithTags: Product = {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    image_url: product.image_url,
    category_id: product.category_id,
    is_available: product.is_available,
    is_featured: product.is_featured,
    sort_order: product.sort_order,
    created_at: product.created_at,
    updated_at: product.updated_at,
    tags: rawProductTags?.map((pt) => pt.tag) ?? [],
  };

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-ink mb-1">
        Editar producto
      </h1>
      <p className="text-ink/60 mb-6">Actualizá los datos de este plato.</p>
      <ProductForm
        categories={categories ?? []}
        tags={tags ?? []}
        product={productWithTags}
      />
    </div>
  );
}
