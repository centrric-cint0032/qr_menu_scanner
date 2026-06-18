"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCartStore } from "@/stores/cart.store";
import { CartBottomBar } from "@/components/customer/CartBottomBar";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus } from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: string;
  imageUrl: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  allergenInfo: string | null;
  trackQuantity: boolean;
  availableQty: number | null;
}

interface Category {
  id: string;
  name: string;
  sortOrder: number;
  items: MenuItem[];
}

interface MenuData {
  restaurant: { name: string; logoUrl: string | null };
  table: { id: string; label: string };
  categories: Category[];
}

function MenuContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const ref = searchParams.get("ref");

  const [data, setData] = useState<MenuData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("");

  const { items: cartItems, addItem, updateQuantity } = useCartStore();

  useEffect(() => {
    if (!ref) {
      router.replace("/menu/invalid");
      return;
    }

    fetch(`/api/v1/public/menu?ref=${ref}`)
      .then((res) => {
        if (!res.ok) throw new Error("Invalid QR code");
        return res.json();
      })
      .then((data: MenuData) => {
        setData(data);
        if (data.categories.length > 0) {
          setActiveCategory(data.categories[0].id);
        }
      })
      .catch(() => {
        router.replace("/menu/invalid");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [ref, router]);

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-muted-foreground font-medium animate-pulse">Loading menu...</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-[#fcfcfc] dark:bg-[#0a0a0a] min-h-screen relative font-sans selection:bg-emerald-500/30">
      {/* Decorative Background Blob */}
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-gray-100/80 to-transparent dark:from-white/[0.02] dark:to-transparent pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto bg-transparent">
        {/* Header */}
        <header className="sticky top-0 bg-white/70 dark:bg-[#0a0a0a]/70 backdrop-blur-2xl z-40 border-b border-gray-200/50 dark:border-white/10 transition-all">
          <div className="pt-8 pb-6 px-6 md:px-8 text-center max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-2">
              {data.restaurant.name}
            </h1>
            <div className="inline-flex items-center gap-2 bg-gray-100 dark:bg-white/5 px-4 py-1.5 rounded-full">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 font-medium">
                {data.table.label}
              </p>
            </div>
          </div>
          
          {/* Category Tabs */}
          <div className="flex flex-nowrap md:justify-center overflow-x-auto px-6 md:px-8 pb-5 gap-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full">
            {data.categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    const yOffset = -140; 
                    const element = document.getElementById(`category-${cat.id}`);
                    const y = element ? element.getBoundingClientRect().top + window.scrollY + yOffset : 0;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                  }}
                  className={`shrink-0 whitespace-nowrap px-6 py-2.5 rounded-full text-sm md:text-base font-semibold transition-all duration-300 ${
                    isActive
                      ? "bg-gray-900 text-white dark:bg-white dark:text-black shadow-md scale-105"
                      : "bg-white dark:bg-[#111] text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white shadow-sm ring-1 ring-gray-200/50 dark:ring-white/5 hover:bg-gray-50 dark:hover:bg-white/5"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </header>

      {/* Menu Items */}
      <div className="p-4 md:p-8 space-y-16 pb-40">
        {data.categories.map((cat) => (
          <div key={cat.id} id={`category-${cat.id}`} className="scroll-mt-40">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-6 tracking-tight text-gray-900 dark:text-white px-2">
              {cat.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {cat.items.map((item) => {
                const cartItem = cartItems.find(i => i.menuItemId === item.id);
                const quantity = cartItem?.quantity || 0;
                const isSoldOut = !item.isAvailable || (item.trackQuantity && item.availableQty === 0);
                const priceNum = parseFloat(item.price);

                return (
                  <div key={item.id} className="group flex gap-4 p-5 md:p-6 rounded-[2rem] bg-white dark:bg-[#111] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-gray-100/80 dark:border-white/5 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_rgb(0,0,0,0.3)] hover:-translate-y-1 transition-all duration-300">
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between">
                          <h3 className="font-bold text-lg md:text-xl text-gray-900 dark:text-white leading-tight pr-2">
                            {item.name}
                          </h3>
                          {isSoldOut && (
                            <Badge variant="destructive" className="shrink-0 text-[10px] md:text-xs px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                              Sold Out
                            </Badge>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 line-clamp-2 md:line-clamp-3 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                        <p className="font-extrabold mt-4 text-xl md:text-2xl text-emerald-600 dark:text-emerald-400">
                          ${priceNum.toFixed(2)}
                        </p>
                      </div>
                      
                      <div className="mt-5 flex items-center">
                        {quantity > 0 ? (
                          <div className="flex items-center gap-4 bg-gray-50 dark:bg-[#1a1a1a] w-fit rounded-full p-1.5 border border-gray-200/50 dark:border-white/5 shadow-inner">
                            <button 
                              onClick={() => updateQuantity(item.id, quantity - 1)}
                              className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-white dark:bg-[#2a2a2a] shadow-sm text-gray-700 dark:text-gray-200 active:scale-90 hover:bg-gray-50 dark:hover:bg-[#333] transition-all"
                            >
                              <Minus className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2.5} />
                            </button>
                            <span className="w-6 text-center font-bold text-base md:text-lg text-gray-900 dark:text-white">{quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, quantity + 1)}
                              disabled={item.trackQuantity && item.availableQty !== null && quantity >= item.availableQty}
                              className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-white dark:bg-[#2a2a2a] shadow-sm text-gray-700 dark:text-gray-200 active:scale-90 hover:bg-gray-50 dark:hover:bg-[#333] transition-all disabled:opacity-50"
                            >
                              <Plus className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2.5} />
                            </button>
                          </div>
                        ) : (
                          <button
                            disabled={isSoldOut}
                            onClick={() => addItem({ menuItemId: item.id, name: item.name, price: priceNum, quantity: 1 })}
                            className="bg-gray-900 dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100 font-bold px-6 py-2.5 md:px-7 md:py-3 rounded-full text-sm md:text-base disabled:opacity-50 disabled:pointer-events-none transition-all active:scale-95 shadow-md hover:shadow-xl hover:shadow-gray-900/20 dark:hover:shadow-white/20"
                          >
                            Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                    {/* Image Container */}
                    <div className="w-[110px] h-[110px] md:w-[140px] md:h-[140px] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-white/5 dark:to-white/10 rounded-2xl shrink-0 flex items-center justify-center overflow-hidden shadow-inner border border-black/5 dark:border-white/5 group-hover:scale-[1.02] transition-transform duration-300">
                       {item.imageUrl ? (
                         // eslint-disable-next-line @next/next/no-img-element
                         <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                       ) : (
                         <div className="flex flex-col items-center justify-center text-gray-300 dark:text-gray-600">
                           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-2"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                           <span className="text-[10px] md:text-xs uppercase tracking-widest font-bold">No Image</span>
                         </div>
                       )}
                    </div>
                  </div>
                );
              })}
              
              {cat.items.length === 0 && (
                <p className="text-muted-foreground text-sm md:text-base py-2 col-span-full">No items available in this category.</p>
              )}
            </div>
          </div>
        ))}
      </div>
      </div>

      <CartBottomBar />
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <MenuContent />
    </Suspense>
  );
}
