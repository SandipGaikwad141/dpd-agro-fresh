import { createClient } from "@/lib/supabase/server";
import HomeClient from "@/components/home/HomeClient";

export default async function HomePage() {
  const supabase = await createClient();

  const [productsRes, bannersRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        `id, name, slug, description, packaging, min_order_quantity, unit, origin, image_url, category_id, categories ( name, slug )`
      )
      .eq("is_available", true)
      .order("created_at", { ascending: false })
      .limit(12),
    supabase
      .from("offers")
      .select("id, title, image_url, link_url")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  return (
    <HomeClient
      products={productsRes.data || []}
      banners={bannersRes.data || []}
    />
  );
}
