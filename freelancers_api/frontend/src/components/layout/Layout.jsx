//src/components/layout/Layout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Header />
                {/* Zone de Contenu Principal (où les pages comme Dashboard, Clients, etc. sont rendues) */}
                <main style={{ padding: '30px', flexGrow: 1, background: '#f4f7f6' }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;