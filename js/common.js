// common.js - shared cart utilities and helpers
const API_BASE = 'https://fakestoreapi.com/products';

// Cart structure in localStorage: { id: { product, qty } }
// Key:
const CART_KEY = 'mini_store_cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function addToCart(product, qty = 1) {
  const cart = getCart();
  if (cart[product.id]) {
    cart[product.id].qty += qty;
  } else {
    cart[product.id] = { product, qty };
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  const cart = getCart();
  delete cart[productId];
  saveCart(cart);
}

function updateQty(productId, qty) {
  const cart = getCart();
  if (!cart[productId]) return;
  cart[productId].qty = Math.max(1, qty);
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartCount();
}

function cartTotal() {
  const cart = getCart();
  let total = 0;
  for (const id in cart) {
    total += cart[id].product.price * cart[id].qty;
  }
  return Number(total.toFixed(2));
}

function cartCount() {
  const cart = getCart();
  let count = 0;
  for (const id in cart) count += cart[id].qty;
  return count;
}

function updateCartCount() {
  const el = document.getElementById('cart-count');
  if (el) el.textContent = cartCount();
}

// call on load in pages to set initial count
document.addEventListener('DOMContentLoaded', updateCartCount);
