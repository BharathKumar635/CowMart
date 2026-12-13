import { useEffect, useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { fetchProducts } from '../services/api';
import './CatalogPages.css';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingId, setAddingId] = useState(null);
  const { addToCart, showToast } = useCart();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchProducts(search)
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load products');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search]);

  const handleAddToCart = async (product) => {
    if (product.availableQuantity <= 0) return;
    setAddingId(product._id);
    try {
      await addToCart({
        itemId: product._id,
        category: 'product',
        quantity: 1,
      });
    } catch (err) {
      showToast(err.message || 'Could not add product to cart', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section className="catalog-page" aria-labelledby="products-heading">
      <div className="catalog-header">
        <div>
          <h1 id="products-heading" className="catalog-header__title">
            Animal Feed Products
          </h1>
          <p className="catalog-header__subtitle">
            Nutritious cattle feeds, mineral mixtures, and dairy supplements.
          </p>
        </div>

        <div className="catalog-search">
          <Search size={18} className="catalog-search__icon" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name..."
            className="catalog-search__input"
            aria-label="Search products by name"
          />
        </div>
      </div>

      {loading && <div className="catalog-state">Loading products...</div>}

      {!loading && error && (
        <div className="catalog-state catalog-state--error">{error}</div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="catalog-state">
          No products found matching &ldquo;{search.trim()}&rdquo;.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="catalog-grid">
          {products.map((product) => {
            const isOutOfStock = product.availableQuantity <= 0;
            const isAdding = addingId === product._id;

            return (
              <article key={product._id} className="catalog-card">
                <div className="catalog-card__image-box">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="catalog-card__image"
                  />
                </div>

                <div className="catalog-card__body">
                  <h2 className="catalog-card__title" title={product.name}>
                    {product.name}
                  </h2>

                  <div className="catalog-card__meta">
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Company</span>
                      <span className="catalog-card__value">{product.company}</span>
                    </div>
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Number of Cages</span>
                      <span className="catalog-card__value">{product.numberOfCages}</span>
                    </div>
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Available Quantity</span>
                      <span className="catalog-card__value">
                        {product.availableQuantity} Packets
                      </span>
                    </div>
                  </div>

                  <p className="catalog-card__price">₹{product.price}</p>

                  <button
                    type="button"
                    className="catalog-card__btn"
                    disabled={isOutOfStock || isAdding}
                    onClick={() => handleAddToCart(product)}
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
