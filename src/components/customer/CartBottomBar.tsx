"use client";

import { useCartStore } from "@/stores/cart.store";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CartDrawer } from "./CartDrawer";
import { ShoppingBag } from "lucide-react";

export function CartBottomBar() {
  const { getTotalItems, getTotalPrice } = useCartStore();
  const totalItems = getTotalItems();
  const totalPrice = getTotalPrice();

  if (totalItems === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-5 md:p-8 z-50 pointer-events-none flex justify-center md:justify-end">
      <div className="w-full md:w-auto min-w-[340px] pointer-events-auto group">
        <Sheet>
          <SheetTrigger className="w-full bg-gradient-to-r from-gray-900 via-gray-800 to-black dark:from-white dark:via-gray-100 dark:to-gray-200 text-white dark:text-black h-16 rounded-[2rem] px-6 flex items-center justify-between shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_40px_-10px_rgba(255,255,255,0.1)] hover:shadow-[0_30px_50px_-10px_rgba(0,0,0,0.4)] transition-all duration-300 active:scale-[0.98] ring-1 ring-white/10 dark:ring-black/10 overflow-hidden relative">
            
            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:animate-shimmer" />

            <div className="flex items-center gap-4 relative z-10">
              <div className="relative flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" strokeWidth={2} />
                <span className="absolute -top-1.5 -right-2.5 bg-emerald-500 text-white text-[11px] font-extrabold w-5 h-5 flex items-center justify-center rounded-full shadow-sm ring-2 ring-gray-900 dark:ring-white">
                  {totalItems}
                </span>
              </div>
              <span className="font-bold text-lg tracking-wide uppercase text-white/90 dark:text-black/90">View Order</span>
            </div>
            <span className="font-extrabold text-xl relative z-10">${totalPrice.toFixed(2)}</span>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[90vh] md:h-[650px] p-0 rounded-t-[2.5rem] md:rounded-[2.5rem] sm:max-w-md sm:mx-auto md:mb-8 md:border md:shadow-2xl overflow-hidden bg-white dark:bg-[#0a0a0a]">
            <CartDrawer />
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
