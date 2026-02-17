import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',

    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const { username, email, password } = formData;

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // if (password !== confirmPassword) {
        //     setError('Passwords do not match');
        //     return;
        // }

        try {
            console.log("Sending register request to /api/auth/register.php");
            const response = await fetch('/api/auth/register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({ username, email, password }),
            });

            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const data = await response.json();
                console.log("Register response:", data);
                if (response.ok) {
                    alert(data.message);
                    navigate('/login');
                } else {
                    setError(data.error || 'Registration failed');
                }
            } else {
                const text = await response.text();
                console.error("Non-JSON response:", text);
                setError(`Server error: ${response.status} ${response.statusText}`);
            }
        } catch (err) {
            console.error("Register error:", err);
            setError('Network error or server unreachable.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h1 className="auth-title">Create Account</h1>
                {error && <div className="error-msg">{error}</div>}
                <form onSubmit={onSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input type="text" className="form-input" name="username" value={username}
                            onChange={onChange} required placeholder="username" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" className="form-input" name="email" value={email}
                            onChange={onChange} required placeholder="john@example.com" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input type="password" className="form-input" name="password" value={password}
                            onChange={onChange} required placeholder="Create a password" />
                    </div>

                    <button type="submit" className="auth-btn">Register</button>
                    <div className="auth-link">
                        Already have an account? <Link to="/login">Sign In</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;