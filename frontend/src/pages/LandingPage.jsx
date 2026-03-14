import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, LogIn, Search, FileText } from 'lucide-react';
import { setAuthToken, setUserProfile, fetchApi } from '../utils/api';
import CinematicHero from '../components/CinematicHero';

const LandingPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [loginMode, setLoginMode] = useState('citizen'); // 'citizen' or 'admin'

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const data = await fetchApi('/auth/login', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      setAuthToken(data.access_token);
      setUserProfile(data.user);
      navigate(data.redirect);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className={`app-container auth-bg ${!showIntro ? 'intro-finished' : ''}`}>
      {showIntro && <CinematicHero onFinished={() => setShowIntro(false)} />}
      
      <div className={`portal-content-wrapper ${!showIntro ? 'show' : 'hide'}`}>
      {/* Top Banner (Government specific styling) */}
      <div style={{ backgroundColor: '#F37021', height: '4px', width: '100%' }}></div>
      <header className="portal-header" style={{ padding: '1rem 4rem' }}>
        <div className="logo-area">
          <ShieldAlert size={40} color="#F37021" />
          <div>
            <h1 style={{ fontSize: '1.8rem' }}>Autonomous Pothole Intelligence</h1>
            <p style={{ fontSize: '1rem' }}>Initiative of Chhattisgarh Infotech Promotion Society (CHIPS)</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
            <Search size={18} /> Public Tracker
          </button>
        </div>
      </header>

      <section className="hero animate-fade">
        <h1>Ensuring Safer State Highways</h1>
        <p>
          Automated pothole detection using state-of-the-art computer vision models.
          Seamlessly detecting, classifying, and reporting to the PG Portal infrastructure.
        </p>
      </section>

      <div style={{ padding: '4rem 2rem', flex: 1, backgroundColor: 'transparent' }}>
        <div className="login-card card animate-fade" style={{ animationDelay: '0.2s' }}>
          {/* Login Mode Toggle */}
          <div style={{ display: 'flex', marginBottom: '1.5rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <button 
              type="button"
              onClick={() => { setLoginMode('citizen'); setError(''); }}
              style={{
                flex: 1, padding: '0.75rem', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                backgroundColor: loginMode === 'citizen' ? 'var(--primary-blue)' : '#f7fafc',
                color: loginMode === 'citizen' ? 'white' : '#4a5568',
                transition: 'all 0.3s ease'
              }}
            >
              Citizen Login
            </button>
            <button 
              type="button"
              onClick={() => { setLoginMode('admin'); setError(''); }}
              style={{
                flex: 1, padding: '0.75rem', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                backgroundColor: loginMode === 'admin' ? '#1a365d' : '#f7fafc',
                color: loginMode === 'admin' ? 'white' : '#4a5568',
                transition: 'all 0.3s ease'
              }}
            >
              Admin Login
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <LogIn size={24} color={loginMode === 'admin' ? '#1a365d' : 'var(--primary-blue)'} />
            <h2 style={{ marginBottom: 0, borderBottom: 'none' }}>
              {loginMode === 'admin' ? 'Administrative Access' : 'Authorized Login'}
            </h2>
          </div>
          
          {error && (
             <div style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#fde8e8', color: '#c53030', borderRadius: '4px', fontSize: '0.9rem' }}>
               {error}
             </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>{loginMode === 'admin' ? 'Administrative Email' : 'Official Email or Citizen ID'}</label>
              <input type="email" name="email" placeholder={loginMode === 'admin' ? 'admin@chips.gov.in' : 'user@example.com'} required onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>{loginMode === 'admin' ? 'Admin Password' : 'Secure Password'}</label>
              <input type="password" name="password" placeholder="••••••••" required onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ 
              width: '100%', marginTop: '1rem',
              backgroundColor: loginMode === 'admin' ? '#1a365d' : undefined
            }} disabled={loading}>
              {loading ? 'Authenticating...' : loginMode === 'admin' ? 'Access Admin Console' : 'Access Portal Dashboard'}
            </button>
          </form>
          
          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            New to the portal? <Link to="/signup" style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>Register Here</Link>
          </div>
        </div>
        
        {/* Features area below login */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '4rem', flexWrap: 'wrap' }}>
            <div className="card" style={{ maxWidth: '300px', textAlign: 'center' }}>
                <ShieldAlert size={32} color="var(--primary-blue)" style={{ margin: '0 auto 1rem' }} />
                <h3>Zero Human Trigger</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    End-to-end automation from drone feed to PG Portal grievance generation.
                </p>
            </div>
            <div className="card" style={{ maxWidth: '300px', textAlign: 'center' }}>
                <FileText size={32} color="var(--accent-orange)" style={{ margin: '0 auto 1rem' }} />
                <h3>Actionable Records</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Severity-based prioritization and geolocated ticketing for public works.
                </p>
            </div>
        </div>
      </div>
      
      <footer style={{ backgroundColor: 'var(--text-dark)', color: 'white', padding: '2rem', textAlign: 'center' }}>
        <p style={{ fontSize: '0.9rem' }}>© 2026 Chhattisgarh Infotech Promotion Society (CHIPS). All Rights Reserved.</p>
      </footer>

      </div>

      <style jsx>{`
        .portal-content-wrapper {
          opacity: 0;
          transform: translateY(20px);
          transition: all 1s ease;
          width: 100%;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .portal-content-wrapper.show {
          opacity: 1;
          transform: translateY(0);
        }
        .portal-content-wrapper.hide {
          display: none;
        }
        .intro-finished {
          animation: final-bg-reveal 2s forwards;
        }
        @keyframes final-bg-reveal {
          from { filter: brightness(0); }
          to { filter: brightness(1); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
