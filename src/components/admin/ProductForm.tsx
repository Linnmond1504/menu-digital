"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase-browser";
import type { Category, Tag, Product } from "@/types";
import { ImagePlus, Loader2, X } from "lucide-react";

interface ProductFormProps {
  categories: Category[];
  tags: Tag[];
  product?: Product; // si viene, es edición
}

export default function ProductForm({
  categories,
  tags,
  product,
}: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    product?.tags?.map((t) => t.id) ?? []
  );
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [imageUrl, setImageUrl] = useState<string | null>(
    product?.image_url ?? null
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleTag(tagId: string) {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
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

    setSaving(true);
    const supabase = createClient();

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      category_id: categoryId || null,
      image_url: imageUrl,
      is_available: isAvailable,
      is_featured: isFeatured,
    };

    let productId = product?.id;

    if (product) {
      const { error: updateError } = await supabase
        .from("products")
        .update(payload)
        .eq("id", product.id);
      if (updateError) {
        setError("No se pudo guardar. Probá de nuevo.");
        setSaving(false);
        return;
      }
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from("products")
        .insert(payload)
        .select()
        .single();
      if (insertError || !inserted) {
        setError("No se pudo crear el producto. Probá de nuevo.");
        setSaving(false);
        return;
      }
      productId = inserted.id;
    }

    // Sincronizar tags: borrar relaciones viejas y crear las nuevas
    if (productId) {
      await supabase.from("product_tags").delete().eq("product_id", productId);
      if (selectedTags.length > 0) {
        await supabase.from("product_tags").insert(
          selectedTags.map((tagId) => ({
            product_id: productId,
            tag_id: tagId,
          }))
        );
      }
    }

    setSaving(false);
    router.push("/admin/productos");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      {/* Imagen */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Foto del producto
        </label>
        <div className="flex items-center gap-4">
          <div className="relative w-28 h-28 rounded-2xl bg-mint-light/30 overflow-hidden shrink-0">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="Vista previa"
                fill
                sizes="112px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-forest/30">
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
          Nombre del producto
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Tostado de jamón y queso"
          className="w-full rounded-2xl border border-ink/15 bg-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-mint transition"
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
          placeholder="Contale al cliente qué incluye este plato"
          className="w-full rounded-2xl border border-ink/15 bg-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-mint transition resize-none"
        />
      </div>

      {/* Precio + Categoría */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">
            Precio
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-2xl border border-ink/15 bg-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-mint transition"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-ink mb-2">
            Categoría
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-2xl border border-ink/15 bg-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-mint transition"
          >
            <option value="">Sin categoría</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Etiquetas
        </label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => toggleTag(tag.id)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
                selectedTags.includes(tag.id)
                  ? "bg-coffee text-white border-coffee"
                  : "bg-white text-coffee border-coffee/30 hover:bg-coffee/5"
              }`}
            >
              #{tag.name}
            </button>
          ))}
        </div>
      </div>

      {/* Switches */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="w-5 h-5 rounded accent-mint"
          />
          <span className="text-sm font-medium text-ink">
            Visible en el menú
          </span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="w-5 h-5 rounded accent-coffee"
          />
          <span className="text-sm font-medium text-ink">
            Marcar como destacado
          </span>
        </label>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving || uploadingImage}
          className="bg-mint hover:bg-mint-light text-white font-semibold rounded-full px-6 py-3 transition disabled:opacity-50"
        >
          {saving ? "Guardando..." : product ? "Guardar cambios" : "Crear producto"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/productos")}
          className="text-ink/60 hover:text-ink font-medium px-4"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
