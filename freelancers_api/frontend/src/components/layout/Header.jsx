import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
    };

    return (
        <header style={{ 
            padding: '15px 30px', 
            background: '#ffffff', 
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
        }}>
            <h1 style={{ fontSize: '1.2rem', margin: 0, color: '#333' }}>
                <span style={{ fontWeight: 'normal' }}>Bienvenue,</span> {user?.first_name}
            </h1>
            
            <button 
                onClick={handleLogout} 
                style={{ 
                    padding: '8px 15px', 
                    background: '#dc3545', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '4px', 
                    cursor: 'pointer' 
                }}
            >
                Déconnexion
            </button>
        </header>
    );
};

export default Header;