import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

const Login = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const { username, password } = formData;

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            console.log("Sending login request to /api/auth/login.php");
            const response = await fetch('/api/auth/login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams(formData),
            });

            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const data = await response.json();
                console.log("Login response:", data);
                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    alert(data.message);
                    navigate('/');
                    window.location.reload();
                } else {
                    setError(data.error || 'Login failed');
                }
            } else {
                const text = await response.text();
                console.error("Non-JSON response:", text);
                setError(`Server error: ${response.status} ${response.statusText}`);
            }
        } catch (err) {
            console.error("Login error:", err);
            setError('Network error or server unreachable.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h1 className="auth-title">Welcome Back</h1>
                {error && <div className="error-msg">{error}</div>}
                <form onSubmit={onSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input type="text" className="form-input" name="username" value={username}
                            onChange={onChange} required placeholder="Enter your username" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input type="password" className="form-input" name="password" value={password}
                            onChange={onChange} required placeholder="Enter your password" />
                    </div>
                    <button type="submit" className="auth-btn">Sign In</button>
                    <div className="auth-link">
                        Don't have an account? <Link to="/register">Sign Up</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;