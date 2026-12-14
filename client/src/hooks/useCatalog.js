import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';

// Shared hook for catalog pages (Medicines, Products, Milk Products)
export function useCatalog(fetchFn, category) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingId, setAddingId] = useState(null);
  const { addToCart, showToast } = useCart();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchFn(search)
      .then((data) => {
        if (!cancelled) setItems(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load items');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchFn, search]);

  const handleAddToCart = async (item) => {
    if (item.availableQuantity <= 0) return;
    setAddingId(item._id);
    try {
      await addToCart({
        itemId: item._id,
        category,
        quantity: 1,
      });
    } catch (err) {
      showToast(err.message || 'Could not add item to cart', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return {
    items,
    search,
    setSearch,
    loading,
    error,
    addingId,
    handleAddToCart,
  };
}
