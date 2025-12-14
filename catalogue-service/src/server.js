const express = require('express');
const morgan = require('morgan');
const router = require('./routes');

const app = express();
const port = process.env.PORT || 4001;

app.use(morgan('dev'));
app.use(express.json());
app.use('/api', router);

app.use((req, res) => {
  res.status(404).json({ error: 'Ressource non trouvée' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(port, () => {
  console.log(`Catalogue service prêt sur le port ${port}`);
});
