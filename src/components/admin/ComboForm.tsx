"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase-browser";
import type { Product, Combo } from "@/types";
import { ImagePlus, Loader2, X, Minus, Plus } from "lucide-react";

interface ComboFormProps {
  products: Product[];
  combo?: Combo; // si viene, es edición
}

export default function ComboForm({ products, combo }: ComboFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(combo?.name ?? "");
  const [description, setDescription] = useState(combo?.description ?? "");
  const [price, setPrice] = useState(combo?.price?.toString() ?? "");
  const [isAvailable, setIsAvailable] = useState(combo?.is_available ?? true);
  const [imageUrl, setImageUrl] = useState<string | null>(
    combo?.image_url ?? null
  );
  const [selectedProducts, setSelectedProducts] = useState<
    Record<string, number>
  >(
    combo?.products?.reduce(
      (acc, cp) => ({ ...acc, [cp.product.id]: cp.quantity }),
      {} as Record<string, number>
    ) ?? {}
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleProduct(productId: string) {
    setSelectedProducts((prev) => {
      const next = { ...prev };
      if (productId in next) {
        delete next[productId];
      } else {
        next[productId] = 1;
      }
      return next;
    });
  }

  function changeQuantity(productId: string, delta: number) {
    setSelectedProducts((prev) => {
      const current = prev[productId] ?? 1;
      const newQty = Math.max(1, current + delta);
      return { ...prev, [productId]: newQty };
    });
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);

    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, file, { cacheControl: "3600" });

    if (uploadError) {
      setError("No se pudo subir la imagen. Probá de nuevo.");
      setUploadingImage(false);
      return;
    }

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    setImageUrl(data.publicUrl);
    setUploadingImage(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !price) {
      setError("Completá al menos el nombre y el precio.");
      return;
    }

    if (Object.keys(selectedProducts).length === 0) {
      setError("Seleccioná al menos un producto para el combo.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      image_url: imageUrl,
      is_available: isAvailable,
    };

    let comboId = combo?.id;

    if (combo) {
      const { error: updateError } = await supabase
        .from("combos")
        .update(payload)
        .eq("id", combo.id);
      if (updateError) {
        setError("No se pudo guardar. Probá de nuevo.");
        setSaving(false);
        return;
      }
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from("combos")
        .insert(payload)
        .select()
        .single();
      if (insertError || !inserted) {
        setError("No se pudo crear el combo. Probá de nuevo.");
        setSaving(false);
        return;
      }
      comboId = inserted.id;
    }

    // Sincronizar productos del combo
    if (comboId) {
      await supabase.from("combo_products").delete().eq("combo_id", comboId);
      const rows = Object.entries(selectedProducts).map(
        ([productId, quantity]) => ({
          combo_id: comboId,
          product_id: productId,
          quantity,
        })
      );
      if (rows.length > 0) {
        await supabase.from("combo_products").insert(rows);
      }
    }

    setSaving(false);
    router.push("/admin/combos");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Imagen */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Foto del combo
        </label>
        <div className="flex items-center gap-4">
          <div className="relative w-28 h-28 rounded-2xl bg-coffee/10 overflow-hidden shrink-0">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="Vista previa"
                fill
                sizes="112px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-coffee/30">
                <ImagePlus size={28} />
              </div>
            )}
            {uploadingImage && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Loader2 className="text-white animate-spin" size={22} />
              </div>
            )}
            {imageUrl && !uploadingImage && (
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
              >
                <X size={12} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border border-ink/15 hover:bg-cream font-medium text-sm rounded-full px-4 py-2.5 transition"
          >
            {imageUrl ? "Cambiar imagen" : "Subir imagen"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
        </div>
      </div>

      {/* Nombre */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Nombre del combo
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Combo Desayuno Completo"
          className="w-full rounded-2xl border border-ink/15 bg-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-coffee transition"
        />
      </div>

      {/* Descripción */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Descripción
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Contale al cliente qué incluye esta promo"
          className="w-full rounded-2xl border border-ink/15 bg-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-coffee transition resize-none"
        />
      </div>

      {/* Precio */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Precio del combo
        </label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="0.00"
          className="w-full rounded-2xl border border-ink/15 bg-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-coffee transition"
        />
        <p className="text-xs text-ink/40 mt-1">
          Puede ser distinto a la suma de los productos individuales.
        </p>
      </div>

      {/* Selección de productos */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Productos incluidos
        </label>
        {products.length === 0 ? (
          <p className="text-sm text-ink/50">
            Primero cargá productos en la sección Productos.
          </p>
        ) : (
          <div className="bg-white rounded-2xl border border-ink/10 divide-y divide-ink/5 max-h-80 overflow-y-auto">
            {products.map((product) => {
              const isSelected = product.id in selectedProducts;
              return (
                <div
                  key={product.id}
                  className="flex items-center gap-3 p-3"
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleProduct(product.id)}
                    className="w-5 h-5 rounded accent-coffee shrink-0"
                  />
                  <span className="flex-1 text-sm font-medium text-ink truncate">
                    {product.name}
                  </span>
                  {isSelected && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => changeQuantity(product.id, -1)}
                        className="w-6 h-6 rounded-full bg-cream flex items-center justify-center text-ink/60 hover:bg-ink/10"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm w-4 text-center">
                        {selectedProducts[product.id]}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(product.id, 1)}
                        className="w-6 h-6 rounded-full bg-cream flex items-center justify-center text-ink/60 hover:bg-ink/10"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Switch disponibilidad */}
      <label className="flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(e) => setIsAvailable(e.target.checked)}
          className="w-5 h-5 rounded accent-coffee"
        />
        <span className="text-sm font-medium text-ink">
          Visible en el menú
        </span>
      </label>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving || uploadingImage}
          className="bg-coffee hover:bg-coffee-dark text-white font-semibold rounded-full px-6 py-3 transition disabled:opacity-50"
        >
          {saving ? "Guardando..." : combo ? "Guardar cambios" : "Crear combo"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/combos")}
          className="text-ink/60 hover:text-ink font-medium px-4"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
