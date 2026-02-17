import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './Products.css';

const ProductDetails = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [addingToCart, setAddingToCart] = useState(false);
    const [cartMessage, setCartMessage] = useState('');

    useEffect(() => {
        const fetchProductDetails = async () => {
            try {
                const response = await fetch(`/api/products/details.php?id=${id}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch product details');
                }
                const data = await response.json();
                if (data.error) {
                    throw new Error(data.error);
                }
                setProduct(data.product);
            } catch (err) {
                console.error("Error fetching product details:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetails();
    }, [id]);



    const handleAddToCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login to add items to cart");
            return;
        }

        console.log("Adding to cart: Product ID:", product.id, "Token:", token);
        setAddingToCart(true);
        setCartMessage('');

        try {
            const response = await fetch('/api/cart/add.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': `Bearer ${token}`
                },
                body: new URLSearchParams({
                    product_id: product.id,
                    quantity: 1
                })
            });

            console.log("Add to cart status:", response.status);
            const contentType = response.headers.get("content-type");

            let data;
            if (contentType && contentType.indexOf("application/json") !== -1) {
                data = await response.json();
            } else {
                const text = await response.text();
                console.error("Non-JSON response:", text);
                data = { error: `Server error: ${response.status}. See console for details.` };
            }

            if (response.ok) {
                setCartMessage('Product added to cart!');
                setTimeout(() => setCartMessage(''), 3000);
            } else {
                setCartMessage(data.error || 'Failed to add to cart');
                console.error("Add to cart failed:", data);
            }
        } catch (err) {
            console.error("Error adding to cart:", err);
            setCartMessage('Error: ' + err.message);
        } finally {
            setAddingToCart(false);
        }
    };

    if (loading) return <div className="loading-msg">Loading product details...</div>;
    if (error) return <div className="error-msg-text">Error: {error}</div>;
    if (!product) return <div className="loading-msg">Product not found.</div>;

    return (
        <div className="details-container">
            <Link to="/products" className="back-link">&larr; Back to Products</Link>
            <div className="details-wrapper">
                <div className="details-image-section">
                    <img
                        src={product.image ? (product.image.startsWith('http') ? product.image : `https://globosoft.co.uk/ecommerce-api/${product.image}`) : 'https://via.placeholder.com/600x600?text=No+Image'}
                        alt={product.name}
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/600x600?text=No+Image';
                        }}
                    />
                </div>
                <div className="details-info-section">
                    <h1 className="details-title">{product.name}</h1>
                    <p className="details-description">{product.description}</p>
                    <div className="details-meta">
                        <span className="details-price">${product.price}</span>
                    </div>
                    <p className="details-date">Added on: {product.created_at ? new Date(product.created_at).toLocaleDateString() : 'N/A'}</p>

                    <button
                        className="add-to-cart-btn"
                        onClick={handleAddToCart}
                        disabled={addingToCart}
                    >
                        {addingToCart ? 'Adding...' : 'Add to Cart'}
                    </button>
                    {cartMessage && <p style={{ marginTop: '1rem', color: cartMessage.includes('Failed') || cartMessage.includes('error') ? 'red' : 'green' }}>{cartMessage}</p>}
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
