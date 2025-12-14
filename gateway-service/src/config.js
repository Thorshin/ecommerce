require('dotenv').config();

const getEnv = (key, fallback) => process.env[key] || fallback;

const config = {
  port: parseInt(getEnv('PORT', '4000'), 10),
  services: {
    catalogue: getEnv('CATALOGUE_SERVICE_URL', 'http://localhost:4001/api'),
    search: getEnv('SEARCH_SERVICE_URL', 'http://localhost:4002/api'),
    commande: getEnv('COMMANDE_SERVICE_URL', 'http://localhost:4003/api')
  },
  corsOrigins: (getEnv('ALLOWED_ORIGINS', '') || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
};

module.exports = config;
