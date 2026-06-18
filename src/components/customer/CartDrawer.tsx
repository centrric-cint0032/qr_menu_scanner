"use client";

import { useCartStore } from "@/stores/cart.store";
import { SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Minus, Plus, Trash2 } from "lucide-react";

export function CartDrawer() {
  const { items, note, setNote, updateQuantity, removeItem, getTotalPrice } = useCartStore();
  const totalPrice = getTotalPrice();

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0a0a0a]">
      <SheetHeader className="p-6 border-b border-gray-100 dark:border-white/5 text-left bg-white/50 dark:bg-black/50 backdrop-blur-xl">
        <SheetTitle className="text-2xl font-extrabold tracking-tight">Your Order</SheetTitle>
      </SheetHeader>
      
      <div className="flex-1 overflow-auto p-6 space-y-6">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
            <div className="w-20 h-20 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300 dark:text-gray-600"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            </div>
            <p className="font-medium text-lg">Your cart is empty</p>
          </div>
        ) : (
          <div className="space-y-6">
            {items.map((item) => (
              <div key={item.menuItemId} className="flex flex-col gap-3 pb-6 border-b border-gray-100 dark:border-white/5 last:border-0">
                <div className="flex justify-between items-start gap-4">
                  <span className="font-bold text-gray-900 dark:text-gray-100 text-lg leading-tight">{item.name}</span>
                  <span className="font-extrabold text-lg">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between items-center mt-1">
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-white/5 rounded-full p-1 border border-gray-200/50 dark:border-white/5 shadow-inner">
                    <button 
                      onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                      className="w-9 h-9 flex items-center justify-center rounded-full bg-white dark:bg-[#222] shadow-sm active:scale-90 transition-transform text-gray-700 dark:text-gray-300"
                    >
                      <Minus className="w-4 h-4" strokeWidth={2.5} />
                    </button>
                    <span className="w-6 text-center font-bold text-base">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                      className="w-9 h-9 flex items-center justify-center rounded-full bg-white dark:bg-[#222] shadow-sm active:scale-90 transition-transform text-gray-700 dark:text-gray-300"
                    >
                      <Plus className="w-4 h-4" strokeWidth={2.5} />
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => removeItem(item.menuItemId)}
                    className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full transition-all active:scale-90"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {items.length > 0 && (
          <div className="pt-4 space-y-3">
            <Label htmlFor="note" className="text-gray-600 dark:text-gray-400 font-medium">Any special requests?</Label>
            <Input 
              id="note" 
              placeholder="e.g. No onions, extra spicy..." 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="bg-gray-50 dark:bg-white/5 border-transparent focus:border-emerald-500 focus:ring-emerald-500/20 rounded-xl h-12"
            />
          </div>
        )}
      </div>
      
      {items.length > 0 && (
        <div className="p-6 bg-white dark:bg-[#0a0a0a] space-y-5 border-t border-gray-100 dark:border-white/5 shadow-[0_-10px_40px_rgba(0,0,0,0.03)] dark:shadow-none z-10">
          <div className="flex justify-between items-center text-xl font-bold">
            <span className="text-gray-600 dark:text-gray-400">Total</span>
            <span className="text-2xl">${totalPrice.toFixed(2)}</span>
          </div>
          <button className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-lg h-16 rounded-2xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
            Place Order
          </button>
        </div>
      )}
    </div>
  );
}
