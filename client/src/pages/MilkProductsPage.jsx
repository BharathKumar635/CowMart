import { useEffect, useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { fetchMilkProducts } from '../services/api';
import './CatalogPages.css';

export default function MilkProductsPage() {
  const [milkProducts, setMilkProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingId, setAddingId] = useState(null);
  const { addToCart, showToast } = useCart();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchMilkProducts(search)
      .then((data) => {
        if (!cancelled) setMilkProducts(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load milk products');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search]);

  const handleAddToCart = async (item) => {
    if (item.availableQuantity <= 0) return;
    setAddingId(item._id);
    try {
      await addToCart({
        itemId: item._id,
        category: 'milk-product',
        quantity: 1,
      });
    } catch (err) {
      showToast(err.message || 'Could not add item to cart', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section className="catalog-page" aria-labelledby="milk-products-heading">
      <div className="catalog-header">
        <div>
          <h1 id="milk-products-heading" className="catalog-header__title">
            Milk Products
          </h1>
          <p className="catalog-header__subtitle">
            Fresh cow milk, butter, paneer, curd, and pure cow ghee from local dairy farms.
          </p>
        </div>

        <div className="catalog-search">
          <Search size={18} className="catalog-search__icon" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search milk products by name..."
            className="catalog-search__input"
            aria-label="Search milk products by name"
          />
        </div>
      </div>

      {loading && <div className="catalog-state">Loading milk products...</div>}

      {!loading && error && (
        <div className="catalog-state catalog-state--error">{error}</div>
      )}

      {!loading && !error && milkProducts.length === 0 && (
        <div className="catalog-state">
          No milk products found matching &ldquo;{search.trim()}&rdquo;.
        </div>
      )}

      {!loading && !error && milkProducts.length > 0 && (
        <div className="catalog-grid">
          {milkProducts.map((item) => {
            const isOutOfStock = item.availableQuantity <= 0;
            const isAdding = addingId === item._id;

            return (
              <article key={item._id} className="catalog-card">
                <div className="catalog-card__image-box">
                  <img
                    src={item.image}
                    alt={`${item.name} (${item.quantityLabel})`}
                    className="catalog-card__image"
                  />
                </div>

                <div className="catalog-card__body">
                  <h2 className="catalog-card__title" title={`${item.name} (${item.quantityLabel})`}>
                    {item.name} ({item.quantityLabel})
                  </h2>

                  <div className="catalog-card__meta">
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Item Name</span>
                      <span className="catalog-card__value">{item.name}</span>
                    </div>
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Pack Size</span>
                      <span className="catalog-card__value">{item.quantityLabel}</span>
                    </div>
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Expiry Date</span>
                      <span className="catalog-card__value">{item.expiryDate}</span>
                    </div>
                  </div>

                  <p className="catalog-card__price">₹{item.price}</p>

                  <button
                    type="button"
                    className="catalog-card__btn"
                    disabled={isOutOfStock || isAdding}
                    onClick={() => handleAddToCart(item)}
                  >
                    <ShoppingCart size={16} strokeWidth={2} />
                    <span>
                      {isOutOfStock
                        ? 'Unavailable'
                        : isAdding
                          ? 'Adding...'
                          : 'Add to Cart'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
