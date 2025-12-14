const { v4: uuid } = require('uuid');

const cart = new Map();
const orders = [];

const listCartItems = () => Array.from(cart.entries()).map(([productId, quantity]) => ({ productId, quantity }));

const upsertCartItem = (productId, quantity) => {
  const current = cart.get(productId) || 0;
  cart.set(productId, current + quantity);
  return cart.get(productId);
};

const removeCartItem = (productId) => cart.delete(productId);

const clearCart = () => cart.clear();

const createOrder = (items) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    id: `ord-${uuid().split('-')[0]}`,
    items,
    total,
    status: 'CREATED',
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  return order;
};

const getOrder = (orderId) => orders.find((order) => order.id === orderId);

module.exports = {
  listCartItems,
  upsertCartItem,
  removeCartItem,
  clearCart,
  createOrder,
  getOrder
};
