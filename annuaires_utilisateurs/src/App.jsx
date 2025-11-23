import React, { useState, useMemo, useEffect } from 'react';
import './App.css';
import useFetch from './hooks/useFetch';
import useLocalStorage from './hooks/useLocalStorage';

function App() {
  const { data: users, loading, error } = useFetch('https://jsonplaceholder.typicode.com/users');
  const [search, setSearch] = useState('');
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [detailsVisible, setDetailsVisible] = useState({});
  const [timer, setTimer] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => (prev > 0 ? prev - 1 : 10));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(user =>
      user.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const toggleDetails = (id) => {
    setDetailsVisible(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>Erreur : {error}</p>;

  return (
    <div className={theme === 'dark' ? 'dark-theme' : 'light-theme'}>
      <button onClick={toggleTheme}>
        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
      </button>

      <h1>Liste des utilisateurs</h1>
      <input
        type="text"
        placeholder="Rechercher un utilisateur..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <p>Auto-refresh dans : {timer} secondes</p>

      <div className="users-grid">
        {filteredUsers.map(user => (
          <div key={user.id} className="user-card">
            <div className="user-header">
              <strong>{user.name}</strong>
              <button onClick={() => toggleDetails(user.id)}>
                {detailsVisible[user.id] ? 'Cacher détails' : 'Voir détails'}
             </button>
</div>

            {detailsVisible[user.id] && (
              <div className="details">
                <p>Email: {user.email}</p>
                <p>Téléphone: {user.phone}</p>
                <p>Adresse: {user.address.street}, {user.address.city}</p>
                <p>Site web: {user.website}</p>
                <p>Société: {user.company.name}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
