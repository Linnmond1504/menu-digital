import { createClient } from "@/lib/supabase-server";
import ComboForm from "@/components/admin/ComboForm";

export default async function NuevoComboPage() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .order("name");

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-ink mb-1">
        Nuevo combo
      </h1>
      <p className="text-ink/60 mb-6">
        Elegí qué productos forman parte de esta promo.
      </p>
      <ComboForm products={products ?? []} />
    </div>
  );
}
