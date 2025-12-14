const express = require('express');
const morgan = require('morgan');
const router = require('./routes');

const app = express();
const port = process.env.PORT || 4003;

app.use(morgan('dev'));
app.use(express.json());
app.use('/api', router);

app.use((req, res) => {
  res.status(404).json({ error: 'Ressource non trouvée' });
});

app.use((err, req, res, next) => {
  console.error('Commande service error:', err.message);
  if (err.response) {
    const { status, data } = err.response;
    return res.status(status).json(data);
  }
  res.status(500).json({ error: err.message || 'Erreur interne' });
});

app.listen(port, () => {
  console.log(`Commande service prêt sur le port ${port}`);
});
