import { useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { removeAuthToken } from '../utils/api';

const Header = () => {
  const navigate = useNavigate();

  const handleSignOut = () => {
    removeAuthToken();
    navigate('/');
  };

  return (
    <header className="portal-header">
      <div className="logo-area">
        <ShieldAlert size={32} color="#F37021" />
        <div>
          <h1>Autonomous Pothole Intelligence</h1>
          <p>Department of Public Works - Remote Sensing Division</p>
        </div>
      </div>
      <div>
        <button 
          className="btn btn-outline" 
          style={{ borderColor: 'white', color: 'white' }}
          onClick={handleSignOut}
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </header>
  );
};

export default Header;
