import { useEffect, useState } from 'react';

const gatewayBaseUrl = import.meta.env.VITE_GATEWAY_URL || '';

// --- Image Mapping Helper ---
const getProductImage = (category, productId) => {
  // Static mapping for consistency based on IDs or fallback to category
  const images = {
    'prd-1001': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80', // Laptop
    'prd-1002': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', // Headphones
    'prd-1003': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80', // Watch
  };

  if (images[productId]) return images[productId];

  // Fallbacks by category
  switch (category?.toLowerCase()) {
    case 'informatique': return 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80';
    case 'audio': return 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&q=80';
    case 'wearable': return 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&q=80';
    default: return 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80'; // Generic gadget
  }
};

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
  const [view, setView] = useState('catalogue'); // 'catalogue' | 'cart'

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
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('q', searchQuery);
      const queryString = params.toString();
      const { items } = await fetchJson(
        `/api/search/search?${queryString}`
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

  const cartTotal = cart.reduce((acc, item) => acc + (item.product?.price || 0) * item.quantity, 0);

  return (
    <div className="app-container">
      <header>
        <div className="logo">TechShop.</div>
        <div className="cart-summary">
          <button className="secondary" onClick={() => { setView(view === 'cart' ? 'catalogue' : 'cart'); setOrder(null); }}>
             {view === 'cart' ? 'Continuer mes achats' : `Panier (${cart.reduce((a, c) => a + c.quantity, 0)})`}
          </button>
        </div>
      </header>

      <main className="main-content">
        {error && <div className="error-msg">{error}</div>}

        {view === 'cart' ? (
          <section>
             <h2 className="section-title">Votre Panier</h2>
             {cart.length === 0 && !order ? (
               <p style={{textAlign: 'center', color: '#6b7280', padding: '2rem'}}>Votre panier est vide.</p>
             ) : (
               <div className="card" style={{maxWidth: '600px', margin: '0 auto'}}>
                 {cart.map((item) => (
                   <div key={item.productId} className="cart-item">
                     <div>
                       <strong>{item.product?.name}</strong>
                       <div style={{fontSize: '0.875rem', color: '#6b7280'}}>
                         {item.product?.price} € x {item.quantity}
                       </div>
                     </div>
                     <span style={{fontWeight: '600'}}>{(item.product?.price * item.quantity).toFixed(2)} €</span>
                   </div>
                 ))}
                 
                 {cart.length > 0 && (
                    <div style={{padding: '1.5rem', borderTop: '1px solid #e5e7eb'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 'bold'}}>
                        <span>Total</span>
                        <span>{cartTotal.toFixed(2)} €</span>
                      </div>
                      <button onClick={handleCheckout} style={{width: '100%'}} disabled={loading}>
                        {loading ? 'Traitement...' : 'Valider la commande'}
                      </button>
                    </div>
                 )}
               </div>
             )}

             {order && (
               <div className="order-success">
                 <h3 style={{margin: '0 0 0.5rem 0'}}>Commande validée !</h3>
                 <p>Référence: <strong>{order.id}</strong></p>
                 <p>Montant total: {order.total.toFixed(2)} €</p>
                 <button className="secondary" onClick={() => { setView('catalogue'); setOrder(null); }} style={{marginTop: '1rem'}}>
                   Retour au catalogue
                 </button>
               </div>
             )}
          </section>
        ) : (
          <>
            <section>
              <form onSubmit={handleSearch} className="search-bar">
                <input
                  type="text"
                  placeholder="Rechercher un produit (ex: casque, ordinateur)..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
                <button type="submit" disabled={loading}>Rechercher</button>
              </form>
            </section>

            {searchResults.length > 0 && (
              <section>
                <h2 className="section-title">Résultats de recherche</h2>
                <div className="product-grid">
                  {searchResults.map((product) => (
                    <ProductCard key={product.id} product={product} onAdd={handleAddToCart} loading={loading} />
                  ))}
                </div>
                <hr style={{margin: '2rem 0', border: '0', borderTop: '1px solid #e5e7eb'}} />
              </section>
            )}

            <section>
              <h2 className="section-title">Notre Catalogue</h2>
              <div className="product-grid">
                {catalogue.map((product) => (
                  <ProductCard key={product.id} product={product} onAdd={handleAddToCart} loading={loading} />
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function ProductCard({ product, onAdd, loading }) {
  const imageUrl = getProductImage(product.category, product.id);
  
  return (
    <div className="card">
      <img src={imageUrl} alt={product.name} className="card-image" />
      <div className="card-body">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'start'}}>
          <h3 className="card-title">{product.name}</h3>
          <span className="stock-tag">{product.stock > 0 ? 'En stock' : 'Rupture'}</span>
        </div>
        <p className="card-desc">{product.description}</p>
        <div className="card-footer">
          <span className="price">{product.price.toFixed(2)} €</span>
          <button onClick={() => onAdd(product.id)} disabled={loading || product.stock <= 0}>
            Ajouter
          </button>
        </div>
      </div>
    </div>
  );
}
