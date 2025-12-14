import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);

  // Get user-specific cart key
  const getCartKey = () => {
    return user ? `cart_${user.id}` : 'cart_guest';
  };

  // Load cart when user changes
  useEffect(() => {
    if (user) {
      const cartKey = getCartKey();
      const saved = localStorage.getItem(cartKey);
      setCartItems(saved ? JSON.parse(saved) : []);
    } else {
      // Clear cart when user logs out
      setCartItems([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Save cart whenever it changes
  useEffect(() => {
    if (user) {
      const cartKey = getCartKey();
      localStorage.setItem(cartKey, JSON.stringify(cartItems));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems, user?.id]);

  const addToCart = (product, quantity = 1, selectedSize = null) => {
    setCartItems(prevItems => {
      // For products with sizes, treat each size as a separate cart item
      const itemKey = selectedSize ? `${product.id}-${selectedSize}` : product.id;
      const existingItem = prevItems.find(item => {
        const itemKeyToCheck = item.selectedSize ? `${item.id}-${item.selectedSize}` : item.id;
        return itemKeyToCheck === itemKey;
      });
      
      if (existingItem) {
        return prevItems.map(item => {
          const itemKeyToCheck = item.selectedSize ? `${item.id}-${item.selectedSize}` : item.id;
          return itemKeyToCheck === itemKey
            ? { ...item, quantity: item.quantity + quantity }
            : item;
        });
      }
      return [...prevItems, { ...product, quantity, selectedSize }];
    });
  };

  const removeFromCart = (itemToRemove) => {
    setCartItems(prevItems => {
      // itemToRemove can be an object with id and selectedSize, or just an id
      if (typeof itemToRemove === 'object') {
        return prevItems.filter(item => {
          const itemKey = item.selectedSize ? `${item.id}-${item.selectedSize}` : item.id;
          const removeKey = itemToRemove.selectedSize ? `${itemToRemove.id}-${itemToRemove.selectedSize}` : itemToRemove.id;
          return itemKey !== removeKey;
        });
      }
      // Legacy support: if just an id is passed, remove first matching item
      return prevItems.filter(item => item.id !== itemToRemove);
    });
  };

  const updateQuantity = (itemToUpdate, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemToUpdate);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item => {
        const itemKey = item.selectedSize ? `${item.id}-${item.selectedSize}` : item.id;
        const updateKey = typeof itemToUpdate === 'object' 
          ? (itemToUpdate.selectedSize ? `${itemToUpdate.id}-${itemToUpdate.selectedSize}` : itemToUpdate.id)
          : itemToUpdate;
        return itemKey === updateKey ? { ...item, quantity } : item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

