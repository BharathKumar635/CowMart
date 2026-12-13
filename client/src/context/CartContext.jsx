import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import {
  addCartItem,
  fetchCart,
  removeCartItemById,
  updateCartItemQty,
} from '../services/api';
import './CartToast.css';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalAmount: 0 });
  const [loadingCart, setLoadingCart] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const data = await fetchCart();
      setCart(data);
    } catch {
      // Keep existing state if server is temporarily unreachable
    } finally {
      setLoadingCart(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [refreshCart]);

  const addToCart = useCallback(
    async ({ itemId, category, quantity = 1 }) => {
      const res = await addCartItem({ itemId, category, quantity });
      setCart(res.cart);
      showToast(res.message || 'Item added to cart', 'success');
      return res;
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    async (itemId, category, quantity) => {
      const res = await updateCartItemQty(itemId, { category, quantity });
      setCart(res.cart);
      return res;
    },
    []
  );

  const removeItem = useCallback(async (itemId, category) => {
    const res = await removeCartItemById(itemId, category);
    setCart(res.cart);
    return res;
  }, []);

  const clearCartLocal = useCallback(() => {
    setCart({ items: [], totalItems: 0, totalAmount: 0 });
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loadingCart,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCartLocal,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          className={`cart-toast cart-toast--${toast.type}`}
          role="status"
          aria-live="polite"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} strokeWidth={2.1} />
          ) : (
            <AlertCircle size={18} strokeWidth={2.1} />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
