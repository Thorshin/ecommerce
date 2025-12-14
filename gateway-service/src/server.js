const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const config = require('./config');

const app = express();

app.use(helmet());
app.use(morgan('combined'));
app.use(express.json());
app.use(
  cors({
    origin: config.corsOrigins.length ? config.corsOrigins : '*',
    credentials: true
  })
);

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false
  })
);

const createServiceProxy = (pathPrefix, target) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    logLevel: 'warn',
    pathRewrite: { [`^${pathPrefix}`]: '' },
    onProxyReq: (proxyReq) => {
      proxyReq.setHeader('x-gateway-service', 'api-gateway');
    }
  });

app.get('/health', (req, res) => {
  res.json({ status: 'ok', gateway: true });
});

app.use('/api/catalogue', createServiceProxy('/api/catalogue', config.services.catalogue));
app.use('/api/search', createServiceProxy('/api/search', config.services.search));
app.use('/api/commande', createServiceProxy('/api/commande', config.services.commande));

app.use((req, res) => {
  res.status(404).json({ error: 'Route inconnue sur le gateway' });
});

app.use((err, req, res, next) => {
  console.error('Gateway error:', err.message);
  res.status(502).json({ error: 'Service indisponible' });
});

app.listen(config.port, () => {
  console.log(`API Gateway démarré sur le port ${config.port}`);
});
