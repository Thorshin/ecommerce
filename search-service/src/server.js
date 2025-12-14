const express = require('express');
const morgan = require('morgan');
const router = require('./routes');

const app = express();
const port = process.env.PORT || 4002;

app.use(morgan('dev'));
app.use(express.json());
app.use('/api', router);

app.use((req, res) => {
  res.status(404).json({ error: 'Ressource non trouvée' });
});

app.use((err, req, res, next) => {
  console.error('Search service error:', err.message);
  res.status(502).json({ error: 'Impossible de récupérer les produits du catalogue' });
});

app.listen(port, () => {
  console.log(`Search service prêt sur le port ${port}`);
});
