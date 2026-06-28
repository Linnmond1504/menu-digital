"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { Pencil, Trash2 } from "lucide-react";

export default function ProductRowActions({
  productId,
}: {
  productId: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "¿Seguro que querés eliminar este producto? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    setDeleting(true);
    const supabase = createClient();
    await supabase.from("products").delete().eq("id", productId);
    setDeleting(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1 shrink-0">
      <Link
        href={`/admin/productos/${productId}`}
        className="p-2 rounded-xl text-forest hover:bg-mint-light/30 transition"
        aria-label="Editar producto"
      >
        <Pencil size={16} />
      </Link>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition disabled:opacity-40"
        aria-label="Eliminar producto"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
