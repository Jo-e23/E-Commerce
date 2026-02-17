import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
        window.location.reload();
    };

    return (
        <nav className="navbar">
            <div className="navbar-logo">
                <Link to="/">Shop</Link>
            </div>
            <ul className="navbar-links">
                <li><Link to="/products" className="nav-link">Products</Link></li>
                {!token ? (
                    <>
                        <li><Link to="/login" className="nav-link">Login</Link></li>
                        <li><Link to="/register" className="nav-link">Register</Link></li>
                    </>
                ) : (
                    <>
                        <li><Link to="/cart" className="nav-link">Cart</Link></li>
                        <li><Link to="/orders" className="nav-link">Orders</Link></li>
                        <li><button onClick={handleLogout} className="nav-btn">Logout</button></li>
                    </>
                )}
            </ul>
        </nav>
    );
};

export default Navbar;