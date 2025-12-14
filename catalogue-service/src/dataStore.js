const { v4: uuid } = require('uuid');

const initialProducts = [
  {
    id: 'prd-1001',
    name: 'Ordinateur Portable Pro 14',
    description: 'Ultrabook 14 pouces avec 16 Go de RAM et SSD 1 To',
    category: 'informatique',
    price: 1899.0,
    stock: 8
  },
  {
    id: 'prd-1002',
    name: 'Casque Audio Sans Fil Silence+',
    description: 'Réduction de bruit active et autonomie 30h',
    category: 'audio',
    price: 249.9,
    stock: 25
  },
  {
    id: 'prd-1003',
    name: 'Montre Connectée Pulse 3',
    description: 'Montre connectée avec suivi avancé de la santé',
    category: 'wearable',
    price: 329.0,
    stock: 15
  }
];

let products = [...initialProducts];

const listProducts = () => products;

const getProduct = (id) => products.find((product) => product.id === id);

const addProduct = (payload) => {
  const product = {
    id: `prd-${uuid().split('-')[0]}`,
    stock: 0,
    ...payload
  };
  products = [...products, product];
  return product;
};

const updateProduct = (id, patch) => {
  let updatedProduct;
  products = products.map((product) => {
    if (product.id !== id) return product;
    updatedProduct = { ...product, ...patch, id: product.id };
    return updatedProduct;
  });
  return updatedProduct;
};

const removeProduct = (id) => {
  const beforeLength = products.length;
  products = products.filter((product) => product.id !== id);
  return beforeLength !== products.length;
};

module.exports = {
  listProducts,
  getProduct,
  addProduct,
  updateProduct,
  removeProduct
};
