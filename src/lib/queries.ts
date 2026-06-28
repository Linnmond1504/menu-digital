import { createClient } from "@/lib/supabase-server";
import type { Category, Tag, Product, Combo } from "@/types";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");
  return data ?? [];
}

export async function getTags(): Promise<Tag[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("tags").select("*").order("name");
  return data ?? [];
}

export async function getMenuProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select(
      `*, category:categories(*), product_tags(tag:tags(*))`
    )
    .eq("is_available", true)
    .order("sort_order");

  if (!data) return [];

  type Row = Product & { product_tags: { tag: Tag }[] };

  // Aplanar product_tags -> tags
  return (data as unknown as Row[]).map((p) => ({
    ...p,
    tags: p.product_tags?.map((pt) => pt.tag) ?? [],
  }));
}

export async function getMenuCombos(): Promise<Combo[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("combos")
    .select(
      `*, combo_products(quantity, product:products(*))`
    )
    .eq("is_available", true)
    .order("sort_order");

  if (!data) return [];

  type Row = Combo & { combo_products: { quantity: number; product: Product }[] };

  return (data as unknown as Row[]).map((c) => ({
    ...c,
    products:
      c.combo_products?.map((cp) => ({
        product: cp.product,
        quantity: cp.quantity,
      })) ?? [],
  }));
}
