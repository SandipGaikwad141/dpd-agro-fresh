import { View, Text, ScrollView, TextInput, TouchableOpacity, Image, Dimensions } from "react-native";
import { useState, useEffect } from "react";
import { Search, Mic, ScanLine } from "lucide-react-native";
import { supabase } from "../../lib/supabase";
import { useRouter } from "expo-router";
import Header from "../../components/Header";

const { width } = Dimensions.get("window");

const getCategoryImage = (slug: string) => {
  const images: Record<string, string> = {
    'fresh-indian-vegetables': 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=200',
    'exotic-vegetables': 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=200',
    'domestic-fruits': 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=200',
    'exotic-imported-fruits': 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=200',
    'pulses-kad-dhanya': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=200',
    'leafy-vegetables': 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=200',
  };
  return images[slug] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200';
};

export default function CatalogueScreen() {
  const [categories, setCategories] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [displayedProducts, setDisplayedProducts] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      const { data: catData } = await supabase.from("categories").select("id, name, slug").limit(10);
      if (catData) setCategories(catData);

      const { data: prodData } = await supabase
        .from("products")
        .select(`id, name, image_url, categories ( name, slug )`)
        .eq("is_available", true)
        .limit(30);
      
      if (prodData) {
        setAllProducts(prodData);
        setDisplayedProducts(prodData);
      }

      const { data: bannerData } = await supabase.from("offers").select("*").eq("is_active", true).limit(3);
      if (bannerData) setBanners(bannerData);
    };

    fetchData();
  }, []);

  const filterCategory = (slug: string | null) => {
    setSelectedCategory(slug);
    if (!slug) {
      setDisplayedProducts(allProducts);
    } else {
      setDisplayedProducts(allProducts.filter(p => (p.categories as any)?.slug === slug));
    }
  };

  return (
    <View className="flex-1 bg-neutral-50">
      <Header />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <View className="bg-white px-4 pb-4 pt-2">
          <View className="flex-row items-center bg-neutral-100 rounded-xl px-4 py-3 border border-neutral-200">
            <Search size={20} color="#57534E" />
            <TextInput placeholder="Search for vegetables, fruits, pulses..." className="flex-1 ml-2 text-neutral-800" placeholderTextColor="#A8A29E" />
            <Mic size={20} color="#57534E" className="mr-3" />
            <ScanLine size={20} color="#57534E" />
          </View>
        </View>

        <View className="bg-white py-5 border-y border-neutral-100 mt-2">
          <View className="flex-row justify-between items-center px-4 mb-4">
            <Text className="text-lg font-extrabold text-neutral-900">Shop by Category</Text>
            {selectedCategory && (
              <TouchableOpacity onPress={() => filterCategory(null)}>
                <Text className="text-forest-600 font-bold text-sm">Clear</Text>
              </TouchableOpacity>
            )}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {categories.map((cat) => (
              <TouchableOpacity 
                key={cat.id} 
                onPress={() => filterCategory(cat.slug)}
                className="items-center mr-6 w-20"
              >
                <View className={`w-16 h-16 rounded-full items-center justify-center mb-2 overflow-hidden border-2 ${selectedCategory === cat.slug ? 'border-forest-600' : 'border-neutral-200'} shadow-sm`}>
                  <Image source={{ uri: getCategoryImage(cat.slug) }} className="w-full h-full" resizeMode="cover" />
                </View>
                <Text className={`text-[11px] font-bold text-center leading-tight ${selectedCategory === cat.slug ? 'text-forest-700' : 'text-neutral-700'}`} numberOfLines={2}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {banners.length > 0 && (
          <View className="my-3">
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {banners.map((banner) => (
                <View key={banner.id} style={{ width: width - 32 }} className="mx-4 rounded-2xl overflow-hidden h-44 shadow-sm border border-neutral-100">
                  <Image source={{ uri: banner.image_url }} className="w-full h-full" resizeMode="cover" />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View className="bg-white p-4 mt-2">
          <Text className="text-xl font-extrabold text-neutral-900 mb-4">
            {selectedCategory ? 'Filtered Products' : 'All Products'}
          </Text>
          <View className="flex-row flex-wrap justify-between">
            {displayedProducts.map((product) => (
              <TouchableOpacity 
                key={product.id}
                onPress={() => router.push({ pathname: "/product/[id]", params: { id: product.id } })}
                className="w-[48%] mb-6"
              >
                <View className="bg-neutral-50 h-44 rounded-xl overflow-hidden mb-2 border border-neutral-100 p-2">
                  {product.image_url ? (
                    <Image source={{ uri: product.image_url }} className="w-full h-full" resizeMode="contain" />
                  ) : (
                    <View className="flex-1 items-center justify-center"><Text className="text-[10px] text-neutral-400">No Image</Text></View>
                  )}
                </View>
                <Text className="font-bold text-neutral-900 text-sm line-clamp-2 h-10 leading-tight">{product.name}</Text>
                <View className="bg-forest-50 border border-forest-500 rounded-lg mt-2 py-2 items-center">
                  <Text className="text-forest-700 font-extrabold text-xs">Request Quote</Text>
                </View>
              </TouchableOpacity>
            ))}
            {displayedProducts.length === 0 && (
              <Text className="text-neutral-500 w-full text-center mt-4">No products found in this category.</Text>
            )}
          </View>
        </View>

      </ScrollView>
    </View>
  );
}