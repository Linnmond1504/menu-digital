"use client";

import { useMemo, useState } from "react";
import type { Category, Tag, Product, Combo } from "@/types";
import ProductCard from "./ProductCard";
import ComboCard from "./ComboCard";
import { Search, X } from "lucide-react";

interface MenuExplorerProps {
  categories: Category[];
  tags: Tag[];
  products: Product[];
  combos: Combo[];
}

export default function MenuExplorer({
  categories,
  tags,
  products,
  combos,
}: MenuExplorerProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [view, setView] = useState<"menu" | "combos">("menu");

  function toggleTag(tagId: string) {
    setActiveTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  }

  function clearFilters() {
    setQuery("");
    setActiveCategory(null);
    setActiveTags([]);
  }

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesQuery =
        query.trim() === "" ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase());

      const matchesCategory =
        !activeCategory || p.category_id === activeCategory;

      const matchesTags =
        activeTags.length === 0 ||
        activeTags.every((tagId) => p.tags?.some((t) => t.id === tagId));

      return matchesQuery && matchesCategory && matchesTags;
    });
  }, [products, query, activeCategory, activeTags]);

  const hasActiveFilters =
    query.trim() !== "" || activeCategory !== null || activeTags.length > 0;

  return (
    <div>
      {/* Buscador + filtros flotantes (glass) */}
      <div className="sticky top-3 z-30 mx-4 md:mx-8 -mt-8">
        <div className="glass rounded-3xl shadow-lg shadow-forest/10 p-3 md:p-4">
          {/* Buscador */}
          <div className="relative mb-3">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-forest/60"
              size={18}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscá un plato, bebida o postre..."
              className="w-full rounded-full bg-white/70 border border-white/60 py-3 pl-11 pr-10 text-sm md:text-base placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-mint transition"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
                aria-label="Limpiar búsqueda"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Toggle Menú / Combos */}
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setView("menu")}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                view === "menu"
                  ? "bg-forest text-white"
                  : "bg-white/60 text-forest hover:bg-white/90"
              }`}
            >
              Menú
            </button>
            <button
              onClick={() => setView("combos")}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                view === "combos"
                  ? "bg-coffee text-white"
                  : "bg-white/60 text-coffee hover:bg-white/90"
              }`}
            >
              Combos y promos
            </button>
          </div>

          {view === "menu" && (
            <>
              {/* Categorías */}
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                <button
                  onClick={() => setActiveCategory(null)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                    activeCategory === null
                      ? "bg-mint text-white border-mint"
                      : "glass-pill text-forest border-transparent hover:border-mint"
                  }`}
                >
                  Todas
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition ${
                      activeCategory === cat.id
                        ? "bg-mint text-white border-mint"
                        : "glass-pill text-forest border-transparent hover:border-mint"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Tags */}
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pt-2">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition ${
                      activeTags.includes(tag.id)
                        ? "bg-coffee text-white border-coffee"
                        : "bg-white/40 text-coffee border-coffee/30 hover:bg-white/70"
                    }`}
                  >
                    #{tag.name}
                  </button>
                ))}
              </div>
            </>
          )}

          {hasActiveFilters && view === "menu" && (
            <button
              onClick={clearFilters}
              className="mt-2 text-xs font-medium text-ink/50 hover:text-ink underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Contenido */}
      <div className="px-4 md:px-8 mt-10 pb-20">
        {view === "menu" ? (
          filteredProducts.length === 0 ? (
            <EmptyState message="No encontramos nada con esos filtros. Probá con otra búsqueda." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {filteredProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )
        ) : combos.length === 0 ? (
          <EmptyState message="Todavía no hay combos o promociones cargadas." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {combos.map((combo, i) => (
              <ComboCard key={combo.id} combo={combo} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-mint-light/40 flex items-center justify-center mb-4">
        <Search className="text-forest" size={26} />
      </div>
      <p className="text-ink/60 max-w-xs">{message}</p>
    </div>
  );
}
