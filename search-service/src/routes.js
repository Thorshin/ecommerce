const express = require('express');
const { fetchProducts } = require('./catalogueClient');

const router = express.Router();

const stringIncludes = (value, query) => value?.toLowerCase().includes(query.toLowerCase());

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'search-service' });
});

router.get('/search', async (req, res, next) => {
  try {
    const products = await fetchProducts();
    const { q, category, priceMin, priceMax, inStock } = req.query;

    let filtered = [...products];

    if (q) {
      filtered = filtered.filter(
        (product) => stringIncludes(product.name, q) || stringIncludes(product.description, q)
      );
    }

    if (category) {
      filtered = filtered.filter((product) => product.category === category);
    }

    if (priceMin) {
      const min = parseFloat(priceMin);
      if (!Number.isNaN(min)) {
        filtered = filtered.filter((product) => product.price >= min);
      }
    }

    if (priceMax) {
      const max = parseFloat(priceMax);
      if (!Number.isNaN(max)) {
        filtered = filtered.filter((product) => product.price <= max);
      }
    }

    if (inStock) {
      const mustBeInStock = ['true', '1', 'oui'].includes(inStock.toLowerCase());
      if (mustBeInStock) {
        filtered = filtered.filter((product) => product.stock > 0);
      }
    }

    res.json({ total: filtered.length, items: filtered });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
