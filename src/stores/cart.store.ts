import { create } from 'zustand';

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  note: string;
  
  // Actions
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  setNote: (note: string) => void;
  
  // Computed (these will be derived in components or via selectors, but we can provide helper getters if using get())
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  note: "",
  
  addItem: (item) => {
    set((state) => {
      const existingItem = state.items.find((i) => i.menuItemId === item.menuItemId);
      if (existingItem) {
        return {
          items: state.items.map((i) => 
            i.menuItemId === item.menuItemId 
              ? { ...i, quantity: i.quantity + (item.quantity || 1) } 
              : i
          )
        };
      }
      return { items: [...state.items, { ...item, quantity: item.quantity || 1 }] };
    });
  },
  
  removeItem: (menuItemId) => {
    set((state) => ({
      items: state.items.filter((i) => i.menuItemId !== menuItemId)
    }));
  },
  
  updateQuantity: (menuItemId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.menuItemId !== menuItemId) };
      }
      return {
        items: state.items.map((i) => 
          i.menuItemId === menuItemId ? { ...i, quantity } : i
        )
      };
    });
  },
  
  clearCart: () => set({ items: [], note: "" }),
  
  setNote: (note) => set({ note }),
  
  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },
  
  getTotalPrice: () => {
    return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }
}));
