import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, UserPlus, FileText } from 'lucide-react';
import { setAuthToken, setUserProfile, fetchApi } from '../utils/api';

const SignupPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    email: '',
    phone: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || "Signup failed");
      }

      // Success
      setAuthToken(data.access_token);
      setUserProfile(data.user);
      navigate(data.redirect);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container auth-bg">
      {/* Top Banner */}
      <div style={{ backgroundColor: '#F37021', height: '4px', width: '100%' }}></div>
      <header className="portal-header" style={{ padding: '1rem 4rem' }}>
        <div className="logo-area">
          <ShieldAlert size={40} color="#F37021" />
          <div style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <h1 style={{ fontSize: '1.8rem' }}>Autonomous Pothole Intelligence</h1>
            <p style={{ fontSize: '1rem' }}>Initiative of Chhattisgarh Infotech Promotion Society (CHIPS)</p>
          </div>
        </div>
      </header>

      <div style={{ padding: '4rem 2rem', flex: 1, backgroundColor: 'transparent' }}>
        <div className="login-card card animate-fade" style={{ maxWidth: '450px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <UserPlus size={24} color="var(--primary-blue)" />
            <h2 style={{ marginBottom: 0, borderBottom: 'none' }}>Citizen Registration</h2>
          </div>
          
          {error && (
             <div style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#fde8e8', color: '#c53030', borderRadius: '4px', fontSize: '0.9rem' }}>
               {error}
             </div>
          )}
          
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" placeholder="John Doe" required onChange={handleChange} />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Date of Birth</label>
                <input type="date" name="dob" required onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="tel" name="phone" placeholder="9876543210" required onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input type="email" name="email" placeholder="citizen@example.com" required onChange={handleChange} />
            </div>
            
            <div className="form-group">
              <label>Secure Password</label>
              <input type="password" name="password" placeholder="••••••••" required onChange={handleChange} minLength="6" />
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? 'Creating Account...' : 'Register as Citizen'}
            </button>
          </form>
          
          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
            Already have an account? <Link to="/" style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>Log In Here</Link>
          </div>
        </div>
      </div>
      
      <footer style={{ backgroundColor: 'var(--text-dark)', color: 'white', padding: '2rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.9rem' }}>© 2026 Chhattisgarh Infotech Promotion Society (CHIPS). All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default SignupPage;
