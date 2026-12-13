import { useEffect, useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { fetchMedicines } from '../services/api';
import './CatalogPages.css';

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingId, setAddingId] = useState(null);
  const { addToCart, showToast } = useCart();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchMedicines(search)
      .then((data) => {
        if (!cancelled) setMedicines(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load medicines');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search]);

  const handleAddToCart = async (medicine) => {
    if (medicine.availableQuantity <= 0) return;
    setAddingId(medicine._id);
    try {
      await addToCart({
        itemId: medicine._id,
        category: 'medicine',
        quantity: 1,
      });
    } catch (err) {
      showToast(err.message || 'Could not add medicine to cart', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <section className="catalog-page" aria-labelledby="medicines-heading">
      <div className="catalog-header">
        <div>
          <h1 id="medicines-heading" className="catalog-header__title">
            Veterinary Medicines
          </h1>
          <p className="catalog-header__subtitle">
            Essential livestock medicines and treatments for dairy cattle.
          </p>
        </div>

        <div className="catalog-search">
          <Search size={18} className="catalog-search__icon" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicines by name..."
            className="catalog-search__input"
            aria-label="Search medicines by name"
          />
        </div>
      </div>

      {loading && <div className="catalog-state">Loading medicines...</div>}

      {!loading && error && (
        <div className="catalog-state catalog-state--error">{error}</div>
      )}

      {!loading && !error && medicines.length === 0 && (
        <div className="catalog-state">
          No medicines found matching &ldquo;{search.trim()}&rdquo;.
        </div>
      )}

      {!loading && !error && medicines.length > 0 && (
        <div className="catalog-grid">
          {medicines.map((med) => {
            const isOutOfStock = med.availableQuantity <= 0;
            const isAdding = addingId === med._id;

            return (
              <article key={med._id} className="catalog-card">
                <div className="catalog-card__image-box">
                  <img
                    src={med.image}
                    alt={med.name}
                    className="catalog-card__image"
                  />
                </div>

                <div className="catalog-card__body">
                  <h2 className="catalog-card__title" title={med.name}>
                    {med.name}
                  </h2>

                  <div className="catalog-card__meta">
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Brand</span>
                      <span className="catalog-card__value">{med.brand}</span>
                    </div>
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Company</span>
                      <span className="catalog-card__value">{med.company}</span>
                    </div>
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Mfg Date</span>
                      <span className="catalog-card__value">{med.manufacturingDate}</span>
                    </div>
                    <div className="catalog-card__row">
                      <span className="catalog-card__label">Expiry Date</span>
                      <span className="catalog-card__value">{med.expiryDate}</span>
                    </div>
                  </div>

                  <p className="catalog-card__price">₹{med.price}</p>

                  <button
                    type="button"
                    className="catalog-card__btn"
                    disabled={isOutOfStock || isAdding}
                    onClick={() => handleAddToCart(med)}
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
