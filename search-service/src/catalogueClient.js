const axios = require('axios');

const catalogueBaseUrl = process.env.CATALOGUE_BASE_URL || 'http://localhost:4001/api';

const client = axios.create({
  baseURL: catalogueBaseUrl,
  timeout: 5000
});

const fetchProducts = async () => {
  const { data } = await client.get('/products');
  return data;
};

module.exports = {
  fetchProducts
};
