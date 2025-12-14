import { useEffect, useState } from 'react';

const gatewayBaseUrl = import.meta.env.VITE_GATEWAY_URL || '';

const fetchJson = async (path, options = {}) => {
  const response = await fetch(`${gatewayBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || 'Erreur réseau');
  }
  if (response.status === 204) return null;
  return response.json();
};

export default function App() {
  const [catalogue, setCatalogue] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadCatalogue = async () => {
    try {
      const data = await fetchJson('/api/catalogue/products');
      setCatalogue(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadCart = async () => {
    try {
      const data = await fetchJson('/api/commande/cart');
      setCart(data.items || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadCatalogue();
    loadCart();
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      const queryString = params.toString();
      const { items } = await fetchJson(
        `/api/search/search${queryString ? `?${queryString}` : ''}`
      );
      setSearchResults(items);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      setLoading(true);
      await fetchJson('/api/commande/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity: 1 })
      });
      await loadCart();
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    try {
      setLoading(true);
      const createdOrder = await fetchJson('/api/commande/orders', {
        method: 'POST'
      });
      setOrder(createdOrder);
      await loadCart();
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section>
        <h2>Catalogue</h2>
        {catalogue.map((product) => (
          <div key={product.id} className="product-card">
            <strong>{product.name}</strong>
            <p>{product.description}</p>
            <p>{product.price.toFixed(2)} € • Stock: {product.stock}</p>
            <button onClick={() => handleAddToCart(product.id)} disabled={loading}>
              Ajouter au panier
            </button>
          </div>
        ))}
      </section>

      <section>
        <h2>Recherche</h2>
        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="mot-clé"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <button type="submit" disabled={loading}>
            Lancer la recherche
          </button>
        </form>
        {searchResults.map((product) => (
          <div key={product.id} className="product-card">
            <strong>{product.name}</strong>
            <p>{product.description}</p>
            <button onClick={() => handleAddToCart(product.id)} disabled={loading}>
              Ajouter au panier
            </button>
          </div>
        ))}
      </section>

      <section>
        <h2>Panier</h2>
        {cart.length === 0 && <p>Panier vide</p>}
        {cart.map((item) => (
          <div key={item.productId} className="product-card">
            <strong>{item.product.name}</strong>
            <p>Quantité: {item.quantity}</p>
          </div>
        ))}
        <button onClick={handleCheckout} disabled={!cart.length || loading}>
          Valider la commande
        </button>
        {order && (
          <div>
            <h3>Commande #{order.id}</h3>
            <p>Total: {order.total.toFixed(2)} €</p>
          </div>
        )}
        {error && <p style={{ color: 'crimson' }}>{error}</p>}
      </section>
    </main>
  );
}
