"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { Pencil, Trash2 } from "lucide-react";

export default function ComboRowActions({ comboId }: { comboId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "¿Seguro que querés eliminar este combo? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    setDeleting(true);
    const supabase = createClient();
    await supabase.from("combos").delete().eq("id", comboId);
    setDeleting(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1 shrink-0">
      <Link
        href={`/admin/combos/${comboId}`}
        className="p-2 rounded-xl text-coffee hover:bg-coffee/10 transition"
        aria-label="Editar combo"
      >
        <Pencil size={16} />
      </Link>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition disabled:opacity-40"
        aria-label="Eliminar combo"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
