import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Products.css';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('/api/products/list.php');
                if (!response.ok) {
                    throw new Error('Failed to fetch products');
                }
                const data = await response.json();
                setProducts(data.products || []);
            } catch (err) {
                console.error("Error fetching products:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    if (loading) return <div className="loading-msg">Loading products...</div>;
    if (error) return <div className="error-msg-text">Error: {error}</div>;

    return (
        <div className="products-container">
            <h1 className="products-title">Our Products</h1>
            {products.length === 0 ? (
                <p className="loading-msg">No products found.</p>
            ) : (
                <div className="products-grid">
                    {products.map((product) => (
                        <div key={product.id} className="product-card">
                            <div className="product-image-container">
                                <img
                                    src={product.image ? (product.image.startsWith('http') ? product.image : `https://globosoft.co.uk/ecommerce-api/${product.image}`) : 'https://via.placeholder.com/300x300?text=No+Image'}
                                    alt={product.name}
                                    className="product-image"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
                                    }}
                                />
                            </div>
                            <div className="product-info">
                                <h3 className="product-name" title={product.name}>{product.name}</h3>
                                <p className="product-description" title={product.description}>{product.description}</p>
                                <div className="product-footer">
                                    <span className="product-price">${product.price}</span>
                                    <Link
                                        to={`/products/${product.id}`}
                                        className="view-details-btn"
                                    >
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Products;