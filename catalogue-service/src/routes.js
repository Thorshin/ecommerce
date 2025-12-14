const express = require('express');
const {
  listProducts,
  getProduct,
  addProduct,
  updateProduct,
  removeProduct
} = require('./dataStore');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'catalogue-service' });
});

router.get('/products', (req, res) => {
  res.json(listProducts());
});

router.get('/products/:id', (req, res) => {
  const product = getProduct(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Produit introuvable' });
  }
  res.json(product);
});

router.post('/products', (req, res) => {
  const { name, price, description, category, stock } = req.body || {};
  if (!name || price === undefined) {
    return res.status(400).json({ error: 'name et price sont requis' });
  }
  const product = addProduct({ name, price, description, category, stock });
  res.status(201).json(product);
});

router.put('/products/:id', (req, res) => {
  const product = updateProduct(req.params.id, req.body || {});
  if (!product) {
    return res.status(404).json({ error: 'Produit introuvable' });
  }
  res.json(product);
});

router.delete('/products/:id', (req, res) => {
  const removed = removeProduct(req.params.id);
  if (!removed) {
    return res.status(404).json({ error: 'Produit introuvable' });
  }
  res.status(204).send();
});

module.exports = router;
