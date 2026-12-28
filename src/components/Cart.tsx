import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import {
  removeProduct,
  incrementProductQuantity,
  decrementProductQuantity,
} from '../features/cart/cartSlice';
import type { RootState } from '../store';
import type { CartItem } from '../features/cart/cart.types';

export default function Cart() {
  const cartItems = useSelector((state: RootState) => state.cart.cartItems);
  const dispatch = useDispatch();
  const removeFromCart = (id: number) => {
    dispatch(removeProduct(id));
  };
  const incrementQuantity = (product: CartItem) => {
    dispatch(incrementProductQuantity({ product }));
  };
  const decrementQuantity = (product: CartItem) => {
    dispatch(decrementProductQuantity({ product }));
  };
  return (
    <section>
      <h2>Cart</h2>
      <ul>
        {cartItems.map((item) => (
          <li key={item.id}>
            <h3>{item.title}</h3>
            <p>Quantity: {item.quantity}</p>
            <button onClick={() => incrementQuantity(item)}>+1</button>
            <button onClick={() => decrementQuantity(item)}>-1</button>
            <button onClick={() => removeFromCart(item.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
