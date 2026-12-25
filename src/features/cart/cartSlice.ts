import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, CartState } from './cart.types';
import type { Product } from '../products/product.types';
const initialState: CartState = { cartItems: [], isCartOpen: false };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addProduct(state, action: PayloadAction<Product>) {
      const cartItem = state.cartItems.filter(({ id }) => id === action.payload.id)[0];
      if (cartItem) {
        cartItem.quantity += 1;
      } else {
        state.cartItems = [
          ...state.cartItems,
          {
            id: action.payload.id,
            title: action.payload.title,
            price: action.payload.price,
            image: action.payload.image,
            quantity: 1,
          },
        ];
      }
    },
    removeProduct(state, action: PayloadAction<Product>) {
      state.cartItems = state.cartItems.filter(({ id }) => id !== action.payload.id);
    },
    incrementProductQuantity(state, action: PayloadAction<{ product: CartItem }>) {
      const product = state.cartItems.filter(({ id }) => id === action.payload.product.id)[0];
      if (product) {
        product.quantity += 1;
      }
    },
    decrementProductQuantity(state, action: PayloadAction<{ product: CartItem }>) {
      const product = state.cartItems.filter(({ id }) => id === action.payload.product.id)[0];
      if (product) {
        if (product.quantity === 1) {
          state.cartItems = state.cartItems.filter(({ id }) => id !== product.id);
          return;
        }
        product.quantity -= 1;
      }
    },
  },
});

export const { addProduct, removeProduct, incrementProductQuantity, decrementProductQuantity } =
  cartSlice.actions;
export default cartSlice.reducer;
