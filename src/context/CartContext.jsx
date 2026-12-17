import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "awn_surplus_cart_v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addToCart = (product, qty = 1) => {
    if (!product?.id) return;
    const availableMax = Math.max(
      1,
      Number(product.remaining_meals ?? product.meals_count ?? 1),
    );
    const requested = Math.min(availableMax, Math.max(1, Number(qty) || 1));

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === product.id);
      if (idx > -1) {
        const next = [...prev];
        const combined = Math.min(availableMax, next[idx].qty + requested);
        next[idx] = { ...next[idx], qty: combined, maxMeals: availableMax };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          food_title: product.food_title,
          food_category: product.food_category || "Meals",
          image_url: product.image_url || "/style1.png",
          pickup_address: product.pickup_address || "Flexible address",
          pickup_window: product.pickup_window || "Flexible pickup",
          donor_name: product.donor_name || "Donor",
          donor_phone: product.donor_phone || "",
          maxMeals: availableMax,
          qty: requested,
        },
      ];
    });
  };

  const updateQty = (id, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, qty: Math.min(item.maxMeals || nextQty, nextQty) }
          : item,
      ),
    );
  };

  const removeFromCart = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalItemsCount = items.reduce((sum, item) => sum + (item.qty || 1), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        totalItemsCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
