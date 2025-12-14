const axios = require('axios');

const catalogueBaseUrl = process.env.CATALOGUE_BASE_URL || 'http://localhost:4001/api';

const fetchProductById = async (productId) => {
  const { data } = await axios.get(`${catalogueBaseUrl}/products/${productId}`);
  return data;
};

module.exports = {
  fetchProductById
};
