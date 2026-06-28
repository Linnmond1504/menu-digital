import MenuHero from "@/components/menu/MenuHero";
import MenuExplorer from "@/components/menu/MenuExplorer";
import {
  getCategories,
  getTags,
  getMenuProducts,
  getMenuCombos,
} from "@/lib/queries";

export const revalidate = 30;

export default async function MenuPage() {
  const [categories, tags, products, combos] = await Promise.all([
    getCategories(),
    getTags(),
    getMenuProducts(),
    getMenuCombos(),
  ]);

  return (
    <main className="flex-1">
      <MenuHero />
      <MenuExplorer
        categories={categories}
        tags={tags}
        products={products}
        combos={combos}
      />
    </main>
  );
}
