import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        first_name: '',
        last_name: '',
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        
        try {
            await register(formData);
            setMessage("Compte créé avec succès ! Vous pouvez maintenant vous connecter.");
            
            setTimeout(() => navigate('/login'), 2000); 
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de la création du compte.");
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f4f7f6' }}>
            <div style={{ padding: '40px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '400px' }}>
                <h2>Créer un Compte Freelance</h2>
                <form onSubmit={handleSubmit}>
                    {/* Champs (Email, Password, Nom, Prénom) */}
                    {Object.keys(formData).map(key => (
                        <div key={key} style={{ marginBottom: '15px' }}>
                            <label style={{ textTransform: 'capitalize' }}>{key.replace('_', ' ')}:</label>
                            <input
                                type={key === 'password' ? 'password' : 'text'}
                                name={key}
                                value={formData[key]}
                                onChange={handleChange}
                                required
                                style={{ width: '100%', padding: '10px', marginTop: '5px', border: '1px solid #ccc', borderRadius: '4px' }}
                            />
                        </div>
                    ))}
                    {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}
                    {message && <p style={{ color: 'green', marginBottom: '15px' }}>{message}</p>}
                    <button type="submit" style={{ width: '100%', padding: '10px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        S'enregistrer
                    </button>
                </form>
                <p style={{ marginTop: '20px', textAlign: 'center' }}>
                    Déjà un compte ? <Link to="/login">Se connecter</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;