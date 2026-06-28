"use client";

import Image from "next/image";
import { ImageOff, Sparkles } from "lucide-react";
import type { Combo } from "@/types";

interface ComboCardProps {
  combo: Combo;
  index: number;
}

export default function ComboCard({ combo, index }: ComboCardProps) {
  return (
    <article
      className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-coffee/20 transition-all duration-300 hover:-translate-y-1 ring-1 ring-coffee/15 animate-fade-up"
      style={{ animationDelay: `${Math.min(index * 60, 400)}ms`, opacity: 0 }}
    >
      <div className="relative w-full aspect-[4/3] bg-coffee/10 overflow-hidden">
        {combo.image_url ? (
          <Image
            src={combo.image_url}
            alt={combo.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-coffee/30">
            <ImageOff size={32} />
          </div>
        )}

        <div className="absolute top-3 left-3 bg-coffee text-white rounded-full px-3 py-1 flex items-center gap-1 text-xs font-semibold">
          <Sparkles size={12} />
          Combo
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-ink leading-snug">
            {combo.name}
          </h3>
          <span className="shrink-0 font-bold text-coffee whitespace-nowrap">
            ${combo.price.toLocaleString("es-AR")}
          </span>
        </div>
        <p className="text-sm text-ink/60 line-clamp-2 mb-2">
          {combo.description}
        </p>

        {combo.products && combo.products.length > 0 && (
          <p className="text-xs text-ink/40">
            Incluye:{" "}
            {combo.products
              .map((cp) =>
                cp.quantity > 1
                  ? `${cp.quantity}x ${cp.product.name}`
                  : cp.product.name
              )
              .join(" + ")}
          </p>
        )}
      </div>
    </article>
  );
}
