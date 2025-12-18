// src/components/project/ProjectFormModal.jsx
import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';

// Styles Modale
const modalOverlayStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
};
const modalContentStyle = {
    background: 'white', padding: '30px', borderRadius: '8px', width: '600px',
    maxHeight: '80vh', overflowY: 'auto', position: 'relative'
};
const formGroupStyle = { marginBottom: '15px' };
const labelStyle = { display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' };
const inputStyle = { width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' };

const ProjectFormModal = ({ project, onClose, onSuccess }) => {
    const isEditing = !!project;

    const [clients, setClients] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        client_id: '',
        billing_type: 'Hourly/Daily Rate',
        hourly_rate: '',
        fixed_amount: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date_estimated: '',
        description: '',
        ...project
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Charger les clients **une seule fois**
    useEffect(() => {
    const fetchClients = async () => {
        try {
            const response = await apiClient.get('/clients', { params: { limit: 100, is_archived: false } }); 
            console.log("Clients API response:", response.data); // <-- Ajouter ce log
            setClients(response.data.clients);

            // Pré-sélectionner le premier client si création
            if (!isEditing && response.data.clients.length > 0) {
                setFormData(prev => ({ ...prev, client_id: response.data.clients[0].id }));
            }
        } catch (err) {
            console.error("Erreur lors de la récupération des clients:", err);
            setError("Impossible de charger la liste des clients.");
        }
    };
    fetchClients();
}, [isEditing]); 

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Validation facturation
        if (formData.billing_type === 'Hourly/Daily Rate' && !formData.hourly_rate) {
            setError("Veuillez spécifier un TJM/Taux Horaire.");
            setLoading(false);
            return;
        }
        if (formData.billing_type === 'Fixed Fee' && !formData.fixed_amount) {
            setError("Veuillez spécifier un Montant Forfaitaire.");
            setLoading(false);
            return;
        }

        try {
            if (isEditing) {
                await apiClient.put(`/projects/${project.id}`, formData);
                alert('Projet mis à jour avec succès !');
            } else {
                await apiClient.post('/projects', formData);
                alert('Projet créé avec succès !');
            }
            onSuccess();
        } catch (err) {
            console.error(err.response?.data);
            setError(err.response?.data?.message || `Erreur lors de ${isEditing ? 'la modification' : 'la création'} du projet.`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
                <button onClick={onClose} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                <h3>{isEditing ? `Modifier le Projet : ${project.name}` : "Créer un Nouveau Projet"}</h3>

                <form onSubmit={handleSubmit}>
                    {/* Nom et Client */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Nom du Projet *</label>
                            <input name="name" type="text" value={formData.name} onChange={handleChange} required style={inputStyle} />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Client *</label>
                            <select 
                              name="client_id" 
                              value={formData.client_id} 
                              onChange={handleChange} 
                              required 
                              style={inputStyle}
                              disabled={clients.length === 0} // <-- uniquement si aucun client n'est chargé
                              >
                              <option value="">-- Sélectionner un client --</option>
                              {clients.map(client => (
                              <option key={client.id} value={client.id}>{client.name}</option>
                              ))}
                            </select>
                        </div>
                    </div>

                    {/* Type de facturation */}
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Type de Facturation *</label>
                        <select name="billing_type" value={formData.billing_type} onChange={handleChange} required style={inputStyle}>
                            <option value="Hourly/Daily Rate">TJM / Taux Horaire</option>
                            <option value="Fixed Fee">Forfait</option>
                        </select>
                    </div>

                    {/* Champs spécifiques */}
                    {formData.billing_type === 'Hourly/Daily Rate' && (
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Taux Horaire / TJM (EUR/h ou EUR/j) *</label>
                            <input
                                name="hourly_rate"
                                type="number"
                                step="0.01"
                                value={formData.hourly_rate}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                    )}
                    {formData.billing_type === 'Fixed Fee' && (
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Montant Forfaitaire (EUR) *</label>
                            <input
                                name="fixed_amount"
                                type="number"
                                step="0.01"
                                value={formData.fixed_amount}
                                onChange={handleChange}
                                required
                                style={inputStyle}
                            />
                        </div>
                    )}

                    {/* Dates */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Date de Début</label>
                            <input name="start_date" type="date" value={formData.start_date} onChange={handleChange} style={inputStyle} />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Date de Fin Estimée</label>
                            <input name="end_date_estimated" type="date" value={formData.end_date_estimated} onChange={handleChange} style={inputStyle} />
                        </div>
                    </div>

                    {/* Description */}
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} style={inputStyle}></textarea>
                    </div>

                    {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...inputStyle,
                            padding: '10px 15px',
                            background: '#007bff',
                            color: 'white',
                            border: 'none',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            marginTop: '20px'
                        }}
                    >
                        {loading ? 'Envoi en cours...' : (isEditing ? 'Sauvegarder les Modifications' : 'Créer le Projet')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProjectFormModal;
