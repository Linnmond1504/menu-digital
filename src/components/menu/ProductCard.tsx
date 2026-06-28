"use client";

import Image from "next/image";
import { ImageOff, Star } from "lucide-react";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  return (
    <article
      className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-forest/15 transition-all duration-300 hover:-translate-y-1 animate-fade-up"
      style={{ animationDelay: `${Math.min(index * 60, 400)}ms`, opacity: 0 }}
    >
      {/* Imagen */}
      <div className="relative w-full aspect-[4/3] bg-mint-light/30 overflow-hidden">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-forest/30">
            <ImageOff size={32} />
          </div>
        )}

        {product.is_featured && (
          <div className="absolute top-3 left-3 glass-pill rounded-full px-3 py-1 flex items-center gap-1 text-xs font-semibold text-coffee">
            <Star size={12} className="fill-coffee text-coffee" />
            Destacado
          </div>
        )}

        {/* Tags flotantes sobre la imagen */}
        {product.tags && product.tags.length > 0 && (
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
            {product.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-forest"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-ink leading-snug">
            {product.name}
          </h3>
          <span className="shrink-0 font-bold text-forest whitespace-nowrap">
            ${product.price.toLocaleString("es-AR")}
          </span>
        </div>
        <p className="text-sm text-ink/60 line-clamp-2">
          {product.description}
        </p>
      </div>
    </article>
  );
}
