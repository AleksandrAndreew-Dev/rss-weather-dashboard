import type { CartItem } from './cart.types';

function isCartItem(item: unknown): item is CartItem {
  return (
    typeof item === 'object' &&
    item !== null &&
    'id' in item &&
    typeof item.id === 'number' &&
    'title' in item &&
    typeof item.title === 'string' &&
    'price' in item &&
    typeof item.price === 'number' &&
    'image' in item &&
    typeof item.image === 'string' &&
    'quantity' in item &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1
  );
}
export function getCartItems(): CartItem[] {
  const raw = localStorage.getItem('cartItems');
  if (raw === null) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every((item) => isCartItem(item))) {
    throw new TypeError(`Invalid cart data`);
  }
  return parsed;
}

export function setCartItems(cartItems: CartItem[]): void {
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
}
