import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        try {
            const stored = localStorage.getItem('dnfactory_cart');
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('dnfactory_cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product, quantity = 1, size = '', color = '') => {
        setCartItems(prev => {
            const key = `${product._id}-${size}-${color}`;
            const existing = prev.find(item => `${item._id}-${item.size}-${item.color}` === key);
            if (existing) {
                return prev.map(item =>
                    `${item._id}-${item.size}-${item.color}` === key
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            return [...prev, {
                _id: product._id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                image: product.images?.[0] || '',
                stock: product.stock,
                quantity,
                size,
                color,
            }];
        });
    };

    const removeFromCart = (id, size = '', color = '') => {
        setCartItems(prev => prev.filter(item =>
            `${item._id}-${item.size}-${item.color}` !== `${id}-${size}-${color}`
        ));
    };

    const updateQuantity = (id, size, color, quantity) => {
        if (quantity < 1) return;
        setCartItems(prev => prev.map(item =>
            `${item._id}-${item.size}-${item.color}` === `${id}-${size}-${color}`
                ? { ...item, quantity }
                : item
        ));
    };

    const clearCart = () => setCartItems([]);

    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal > 5000 ? 0 : (cartItems.length > 0 ? 350 : 0);
    const total = subtotal + shipping;

    return (
        <CartContext.Provider value={{
            cartItems, addToCart, removeFromCart, updateQuantity, clearCart,
            itemCount, subtotal, shipping, total,
        }}>
            {children}
        </CartContext.Provider>
    );
};
