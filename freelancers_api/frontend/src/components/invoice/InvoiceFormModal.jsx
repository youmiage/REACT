//frontend/src/components/invoice/InvoiceFormModal.jsx
import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';

// Réutilisation des styles
const modalOverlayStyle = { /* ... styles */ };
const modalContentStyle = { background: 'white', padding: '30px', borderRadius: '8px', width: '550px', maxHeight: '80vh', overflowY: 'auto', position: 'relative' };
const formGroupStyle = { marginBottom: '15px' };
const labelStyle = { display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' };
const inputStyle = { width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' };


const InvoiceFormModal = ({ onClose, onSuccess }) => {
    const [clients, setClients] = useState([]);
    const [projects, setProjects] = useState([]); // Projets du client sélectionné
    const [formData, setFormData] = useState({
        client_id: '',
        project_id: '',
        start_date: '',
        end_date: '',
        invoice_date: new Date().toISOString().split('T')[0], // Aujourd'hui par défaut
        due_days: 30, // 30 jours par défaut
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // 1. Charger la liste des clients au montage
    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await apiClient.get('/clients', { params: { limit: 100 } }); 
                setClients(response.data.clients);
            } catch (err) {
                console.error("Erreur lors de la récupération des clients:", err);
            }
        };
        fetchClients();
    }, []);
    
    // 2. Charger les projets lorsque le client change
    useEffect(() => {
        if (formData.client_id) {
            const fetchProjects = async () => {
                 try {
                    const response = await apiClient.get('/projects', { 
                        params: { client_id: formData.client_id, status: 'Active', limit: 100 } 
                    });
                    setProjects(response.data.projects);
                    // Réinitialiser le projet si le client change
                    setFormData(prev => ({ ...prev, project_id: '' }));
                } catch (err) {
                    console.error("Erreur lors de la récupération des projets:", err);
                }
            };
            fetchProjects();
        } else {
            setProjects([]);
        }
    }, [formData.client_id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        // Validation minimale
        if (!formData.client_id) {
            setError("Veuillez sélectionner un client.");
            setLoading(false);
            return;
        }

        try {
            console.log('[INVOICE FORM] payload:', formData);
            // Appel à l'API de génération (POST /api/invoices/generate)
            const response = await apiClient.post('/invoices/generate', formData);
            
            alert(`Facture Brouillon N° ${response.data.invoice_number} créée avec succès pour ${response.data.Client?.name || ''} !`);
            
            onSuccess(); // Ferme la modale et rafraîchit la liste
        } catch (err) {
            console.error(err.response?.data);
            const message = err.response?.data?.message || "Erreur lors de la génération de la facture.";
            const reason = err.response?.data?.reason;
            setError(reason ? `${message} (${reason})` : message);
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
                <h3>Générer une Nouvelle Facture</h3>
                
                <form onSubmit={handleSubmit}>
                    
                    {/* Client */}
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Client *</label>
                        <select 
                            name="client_id" 
                            value={formData.client_id} 
                            onChange={handleChange} 
                            required 
                            style={inputStyle}
                        >
                            <option value="">-- Sélectionner un client --</option>
                            {clients.map(client => (
                                <option key={client.id} value={client.id}>{client.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Projet (Optionnel) */}
                    {projects.length > 0 && (
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Projet (Optionnel - filtre temps/forfait)</label>
                            <select 
                                name="project_id" 
                                value={formData.project_id} 
                                onChange={handleChange} 
                                style={inputStyle}
                            >
                                <option value="">Tous les projets du client</option>
                                {projects.map(project => (
                                    <option key={project.id} value={project.id}>{project.name} ({project.billing_type})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Période (pour facturation au temps) */}
                    <h4>Période de Temps à Inclure (Optionnel)</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Date de Début</label>
                            <input name="start_date" type="date" value={formData.start_date} onChange={handleChange} style={inputStyle} />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Date de Fin</label>
                            <input name="end_date" type="date" value={formData.end_date} onChange={handleChange} style={inputStyle} />
                        </div>
                    </div>
                    
                    {/* Dates Facture/Échéance */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Date de Facture *</label>
                            <input name="invoice_date" type="date" value={formData.invoice_date} onChange={handleChange} required style={inputStyle} />
                        </div>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Jours avant Échéance</label>
                            <input name="due_days" type="number" min="0" value={formData.due_days} onChange={handleChange} style={inputStyle} />
                        </div>
                    </div>


                    {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}

                    <button 
                        type="submit" 
                        disabled={loading} 
                        style={{ ...inputStyle, padding: '10px 15px', background: '#007bff', color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '20px' }}
                    >
                        {loading ? 'Génération en cours...' : 'Générer la Facture (Brouillon)'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default InvoiceFormModal;