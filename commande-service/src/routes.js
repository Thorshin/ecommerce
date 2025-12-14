const express = require('express');
const { fetchProductById } = require('./catalogueClient');
const {
  listCartItems,
  upsertCartItem,
  removeCartItem,
  clearCart,
  createOrder,
  getOrder
} = require('./cartStore');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'commande-service' });
});

router.get('/cart', async (req, res, next) => {
  try {
    const cartItems = listCartItems();
    const detailedItems = await Promise.all(
      cartItems.map(async (item) => {
        const product = await fetchProductById(item.productId);
        return {
          productId: item.productId,
          quantity: item.quantity,
          product
        };
      })
    );
    res.json({ items: detailedItems });
  } catch (error) {
    next(error);
  }
});

router.post('/cart/items', async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body || {};
    if (!productId) {
      return res.status(400).json({ error: 'productId est requis' });
    }
    const parsedQuantity = parseInt(quantity, 10) || 1;
    if (parsedQuantity <= 0) {
      return res.status(400).json({ error: 'quantity doit être positive' });
    }
    const product = await fetchProductById(productId);
    if (product.stock < parsedQuantity) {
      return res.status(400).json({ error: 'Stock insuffisant pour ce produit' });
    }

    const totalQuantity = upsertCartItem(productId, parsedQuantity);
    res.status(201).json({ productId, quantity: totalQuantity });
  } catch (error) {
    next(error);
  }
});

router.delete('/cart/items/:productId', (req, res) => {
  const removed = removeCartItem(req.params.productId);
  if (!removed) {
    return res.status(404).json({ error: 'Article introuvable dans le panier' });
  }
  res.status(204).send();
});

router.post('/orders', async (req, res, next) => {
  try {
    const cartItems = listCartItems();
    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Le panier est vide' });
    }

    const itemsWithProduct = await Promise.all(
      cartItems.map(async (item) => {
        const product = await fetchProductById(item.productId);
        if (product.stock < item.quantity) {
          throw new Error(`Stock insuffisant pour ${product.name}`);
        }
        return {
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
          name: product.name
        };
      })
    );

    const order = createOrder(itemsWithProduct);
    clearCart();

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.get('/orders/:orderId', (req, res) => {
  const order = getOrder(req.params.orderId);
  if (!order) {
    return res.status(404).json({ error: 'Commande introuvable' });
  }
  res.json(order);
});

module.exports = router;
