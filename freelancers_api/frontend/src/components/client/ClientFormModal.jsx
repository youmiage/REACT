//frontend/src/components/client/ClientsListModal.jsx
import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';

// Styles de la Modale (pour simuler un système de modale simple)
const modalOverlayStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
    background: 'rgba(0, 0, 0, 0.6)', 
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 
};
const modalContentStyle = {
    background: 'white', padding: '30px', borderRadius: '8px', width: '500px', 
    maxHeight: '80vh', overflowY: 'auto', position: 'relative'
};

const ClientFormModal = ({ client, onClose, onSuccess }) => {
    const isEditing = !!client;
    const [formData, setFormData] = useState({
        name: '',
        type: 'Entreprise',
        contact_name: '',
        contact_email: '',
        contact_phone: '',
        billing_address: '',
        notes: '',
        ...client, // Charge les données client si mode modification
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            if (isEditing) {
                // Requête PUT pour la modification
                await apiClient.put(`/clients/${client.id}`, formData);
                alert('Client mis à jour avec succès !');
            } else {
                // Requête POST pour la création
                await apiClient.post('/clients', formData);
                alert('Client créé avec succès !');
            }
            onSuccess(); // Ferme la modale et rafraîchit la liste
        } catch (err) {
            console.error(err.response?.data);
            setError(err.response?.data?.message || `Erreur lors de ${isEditing ? 'la modification' : 'la création'} du client.`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
                <button onClick={onClose} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>
                    &times;
                </button>
                <h3>{isEditing ? `Modifier le Client : ${client.name}` : "Créer un Nouveau Client"}</h3>
                
                <form onSubmit={handleSubmit}>
                    {/* Nom du Client (Obligatoire) */}
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Nom du Client *</label>
                        <input name="name" type="text" value={formData.name} onChange={handleChange} required style={inputStyle} />
                    </div>

                    {/* Type de Client */}
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Type</label>
                        <select name="type" value={formData.type} onChange={handleChange} style={inputStyle}>
                            <option value="Entreprise">Entreprise</option>
                            <option value="Particulier">Particulier</option>
                        </select>
                    </div>

                    {/* Contact Principal */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Contact Principal (Nom)</label>
                            <input name="contact_name" type="text" value={formData.contact_name} onChange={handleChange} style={inputStyle} />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Email du Contact</label>
                            <input name="contact_email" type="email" value={formData.contact_email} onChange={handleChange} style={inputStyle} />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Téléphone du Contact</label>
                            <input name="contact_phone" type="text" value={formData.contact_phone} onChange={handleChange} style={inputStyle} />
                        </div>
                    </div>
                    
                    {/* Adresse de Facturation */}
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Adresse de Facturation</label>
                        <textarea name="billing_address" value={formData.billing_address} onChange={handleChange} style={inputStyle}></textarea>
                    </div>

                    {/* Notes Internes */}
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Notes Internes</label>
                        <textarea name="notes" value={formData.notes} onChange={handleChange} style={inputStyle}></textarea>
                    </div>

                    {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}

                    <button 
                        type="submit" 
                        disabled={loading} 
                        style={{ 
                            padding: '10px 15px', 
                            background: '#007bff', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '4px', 
                            cursor: loading ? 'not-allowed' : 'pointer',
                            marginTop: '20px',
                            width: '100%',
                        }}
                    >
                        {loading ? 'Envoi en cours...' : (isEditing ? 'Sauvegarder les Modifications' : 'Créer le Client')}
                    </button>
                </form>
            </div>
        </div>
    );
};

// Styles de formulaire simples
const formGroupStyle = { marginBottom: '15px' };
const labelStyle = { display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' };
const inputStyle = { width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' };

export default ClientFormModal;