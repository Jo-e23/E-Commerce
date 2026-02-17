import React from 'react';
import { Link } from 'react-router-dom';
import Products from './Products';
import './Home.css';

const Homepage = () => {
    return (
        <div className="homepage-container">
            <section className="container">
                <h2 className="products-title" style={{ marginTop: '2rem', marginBottom: '1rem' }}>Featured Products</h2>
                <Products />
            </section>
        </div>
    );
};

export default Homepage;