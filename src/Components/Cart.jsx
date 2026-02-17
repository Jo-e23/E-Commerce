import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Cart.css';

const Cart = () => {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [total, setTotal] = useState(0);

    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [address, setAddress] = useState('');
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [checkoutError, setCheckoutError] = useState(null);

    useEffect(() => {
        fetchCart();
    }, []);

    useEffect(() => {
        const newTotal = cartItems.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
        setTotal(newTotal);
    }, [cartItems]);

    const fetchCart = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error("Please login to view your cart");
            }

            const response = await fetch('/api/cart/view.php', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch cart');
            }

            const data = await response.json();
            setCartItems(data.cart || []);
        } catch (err) {
            console.error("Error fetching cart:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        setCheckoutLoading(true);
        setCheckoutError(null);

        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login to checkout");
            return;
        }

        try {
            // Get location if possible, otherwise send dummy or empty
            let latitude = "0";
            let longitude = "0";

            if (navigator.geolocation) {
                try {
                    const position = await new Promise((resolve, reject) => {
                        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
                    });
                    latitude = position.coords.latitude.toString();
                    longitude = position.coords.longitude.toString();
                    console.log("Got location:", latitude, longitude);
                } catch (gpsError) {
                    console.warn("Could not get location, using defaults:", gpsError.message);
                }
            } else {
                console.warn("Geolocation not supported");
            }

            console.log("Sending checkout request...");

            // Try sending as JSON first (as per doc), but if that fails we might need form data.
            // Following the pattern that worked for Add To Cart, let's try Form Data if JSON fails, or stick to what worked there.
            // However, the doc says JSON body for checkout. Let's send JSON as requested, but log if it fails.

            const response = await fetch('/api/checkout/checkout.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': `Bearer ${token}`
                },
                body: new URLSearchParams({
                    address,
                    latitude,
                    longitude
                })
            });

            console.log("Checkout status:", response.status);

            const contentType = response.headers.get("content-type");
            let data;
            if (contentType && contentType.indexOf("application/json") !== -1) {
                data = await response.json();
            } else {
                const text = await response.text();
                // If it failed with 400 "Cart is empty", it's a valid error.
                // If it's HTML error, log it.
                if (!response.ok) {
                    console.error("Non-JSON checkout response:", text);
                    data = { error: `Server error: ${response.status}` };
                } else {
                    // Try to parse text just in case
                    try {
                        data = JSON.parse(text);
                    } catch (e) {
                        data = { message: "Success" };
                    }
                }
            }

            if (response.ok) {
                alert('Purchase completed successfully!');
                navigate('/orders');
            } else {
                setCheckoutError(data.error || 'Checkout failed');
            }
        } catch (err) {
            console.error("Checkout error:", err);
            setCheckoutError('Network error during checkout');
        } finally {
            setCheckoutLoading(false);
        }
    };

    if (loading) return <div className="loading-msg">Loading cart...</div>;
    if (error) return <div className="error-msg-text">Error: {error}</div>;

    if (isCheckingOut) {
        return (
            <div className="cart-container">
                <h1 className="cart-title">Checkout</h1>
                <button onClick={() => setIsCheckingOut(false)} className="back-link" style={{ marginBottom: '1rem', border: 'none', background: 'none', cursor: 'pointer', fontSize: '1rem' }}>&larr; Back to Cart</button>

                <div className="cart-summary" style={{ alignItems: 'flex-start', borderTop: 'none' }}>
                    <div className="cart-total">
                        <span>Total to Pay:</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                </div>

                {checkoutError && <div className="error-msg-text">{checkoutError}</div>}

                <form onSubmit={handleCheckout} style={{ marginTop: '2rem' }}>
                    <div className="form-group">
                        <label className="form-label">Shipping Address</label>
                        <textarea
                            className="form-input"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            required
                            placeholder="Enter your full shipping address"
                            rows="4"
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        className="checkout-btn"
                        disabled={checkoutLoading}
                        style={{ width: '100%', marginTop: '1rem' }}
                    >
                        {checkoutLoading ? 'Processing...' : 'Complete Purchase'}
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <h1 className="cart-title">Your Cart</h1>
            {cartItems.length === 0 ? (
                <div className="empty-cart">
                    <p>Your cart is empty.</p>
                    <Link to="/products" className="continue-shopping">Start Shopping</Link>
                </div>
            ) : (
                <>
                    <div className="cart-items">
                        {cartItems.map((item) => (
                            <div key={item.id} className="cart-item">
                                <div className="cart-item-image">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.product_name}
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                                            }}
                                        />
                                    ) : (
                                        <div className="no-image-placeholder">No Image</div>
                                    )}
                                </div>
                                <div className="cart-item-details">
                                    <h3>{item.product_name}</h3>
                                    <p className="item-price">${item.price}</p>
                                </div>
                                <div className="cart-item-quantity">
                                    <span>Qty: {item.quantity}</span>
                                </div>
                                <div className="cart-item-total">
                                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="cart-summary">
                        <div className="cart-total">
                            <span>Total:</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                        <button className="checkout-btn" onClick={() => setIsCheckingOut(true)}>Proceed to Checkout</button>
                    </div>
                </>
            )}
        </div>
    );
};

export default Cart;