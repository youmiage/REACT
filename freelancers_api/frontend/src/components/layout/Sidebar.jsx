import React from 'react';
import { NavLink } from 'react-router-dom';

const sidebarStyle = {
    width: '250px',
    background: '#343a40', 
    color: 'white',
    height: '100vh',
    padding: '20px 0',
    flexShrink: 0,
};

const navLinkStyle = {
    display: 'block',
    padding: '12px 30px',
    textDecoration: 'none',
    color: '#adb5bd',
    transition: 'background-color 0.2s',
};

// Style pour le lien actif (mise en évidence de la page actuelle)
const activeLinkStyle = {
    ...navLinkStyle, 
    background: '#007bff', 
    color: 'white',
    fontWeight: 'bold',
};

const Sidebar = () => {
    
    // Structure de navigation basée sur les modules du Backend
    const navItems = [
        { path: '/dashboard', label: 'Tableau de Bord' },
        { path: '/clients', label: 'Clients' },
        { path: '/projects', label: 'Projets' },
        { path: '/tasks', label: 'Tâches (Kanban)' },
        { path: '/time-tracking', label: 'Suivi du Temps' },
        { path: '/invoices', label: 'Facturation' },
        { path: '/settings', label: 'Paramètres' },
    ];

    return (
        <nav style={sidebarStyle}>
            <div style={{ padding: '0 30px 30px', fontSize: '1.5rem', fontWeight: 'bold', color: '#4d90fe' }}>
                Freelance App
            </div>
            <ul>
                {navItems.map((item) => (
                    <li key={item.path} style={{ listStyle: 'none', margin: 0 }}>
                        <NavLink 
                            to={item.path} 
                            style={({ isActive }) => (isActive ? activeLinkStyle : navLinkStyle)}
                        >
                            {item.label}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default Sidebar;