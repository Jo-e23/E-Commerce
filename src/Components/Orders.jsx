import React, { useState, useEffect } from 'react';
import './Cart.css'; // Reuse cart styles

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error("Please login to view your orders");
            }

            const response = await fetch('/api/orders/list.php', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch orders');
            }

            const data = await response.json();
            setOrders(data.orders || []);
        } catch (err) {
            console.error("Error fetching orders:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-msg">Loading orders...</div>;
    if (error) return <div className="error-msg-text">Error: {error}</div>;

    return (
        <div className="cart-container">
            <h1 className="cart-title">My Orders</h1>
            {orders.length === 0 ? (
                <div className="empty-cart">
                    <p>You have no past orders.</p>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div key={order.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', marginBottom: '1.5rem', backgroundColor: '#f9f9f9' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>
                                <div>
                                    <h3 style={{ margin: 0 }}>Order #{order.id}</h3>
                                    <span style={{ fontSize: '0.9rem', color: '#666' }}>{new Date(order.created_at).toLocaleDateString()}</span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#28a745' }}>${order.total}</span>
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}><strong>Shipping To:</strong> {order.address}</p>
                            </div>
                            <div className="order-items">
                                {order.items && order.items.map((item, index) => (
                                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderTop: index > 0 ? '1px solid #eee' : 'none' }}>
                                        <span>{item.product_name} x {item.quantity}</span>
                                        <span>${item.price}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Orders;