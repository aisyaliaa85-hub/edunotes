import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FaBookOpen } from 'react-icons/fa';
import { FiLogOut } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const { error } = await signOut();
      if (error) throw error;
      toast.success('Berhasil keluar!');
      navigate('/login');
    } catch (error) {
      toast.error('Gagal keluar: ' + error.message);
    }
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand" style={{ gap: '6px' }}>
          <span style={{ fontSize: '1.65rem' }}>📚</span>
          <span>Edu Notes</span>
        </Link>
        
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '0.9rem', color: '#718096', display: 'none' /* Can show on desktop */ }} className="navbar-email">
              {user.email}
            </span>
            <button className="btn btn-secondary" onClick={handleLogout} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              <FiLogOut />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
