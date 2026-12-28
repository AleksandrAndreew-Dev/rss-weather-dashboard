import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import cartReducer from './features/cart/cartSlice';
import { getCartItems, setCartItems } from './features/cart/cartStorage';
import type { CartState } from './features/cart/cart.types';

const listenerMiddleware = createListenerMiddleware<{ cart: CartState }>();

listenerMiddleware.startListening({
  predicate: (_action, currentState, previousState) => {
    return currentState.cart.cartItems !== previousState.cart.cartItems;
  },
  effect: (_action, listenerApi) => {
    const cartItems = listenerApi.getState().cart.cartItems;
    setCartItems(cartItems);
  },
});

const store = configureStore({
  reducer: {
    cart: cartReducer,
  },

  preloadedState: { cart: { cartItems: getCartItems(), isCartOpen: false } },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listenerMiddleware.middleware),
});

export default store;
export type RootState = ReturnType<typeof store.getState>;
