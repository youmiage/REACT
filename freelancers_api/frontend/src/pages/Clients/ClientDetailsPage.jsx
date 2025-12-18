//frontend/src/pages/Clients/ClientDetailsPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const ClientDetailsPage = () => {
    const { id } = useParams(); // Récupère l'ID du client depuis l'URL
    const navigate = useNavigate();
    const [clientData, setClientData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchClientDetails = async () => {
            try {
                const response = await apiClient.get(`/clients/${id}`);
                setClientData(response.data); // Contient client, projects, invoices
            } catch (err) {
                console.error(err);
                setError("Impossible de charger les détails du client.");
            } finally {
                setLoading(false);
            }
        };

        fetchClientDetails();
    }, [id]);

    if (loading) return <div>Chargement des détails du client...</div>;
    if (error) return <div style={{ color: 'red' }}>{error}</div>;
    if (!clientData) return <div>Client non trouvé.</div>;
    
    const { client, projects, invoices } = clientData;

    return (
        <div>
            <button onClick={() => navigate('/clients')} style={{ marginBottom: '20px', padding: '10px', cursor: 'pointer' }}>
                &larr; Retour à la liste
            </button>
            
            <h2 style={{ borderBottom: '2px solid #ccc', paddingBottom: '10px' }}>Fiche Client : {client.name}</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', background: 'white', padding: '20px', borderRadius: '8px' }}>
                {/* Colonne d'information Client */}
                <div>
                    <h3>Informations Générales</h3>
                    <p><strong>Type:</strong> {client.type}</p>
                    <p><strong>Contact:</strong> {client.contact_name}</p>
                    <p><strong>Email:</strong> {client.contact_email}</p>
                    <p><strong>Téléphone:</strong> {client.contact_phone}</p>
                    <p><strong>Adresse de Facturation:</strong> <br/>{client.billing_address}</p>
                    <p><strong>Notes:</strong> {client.notes || 'Aucune'}</p>
                </div>

                {/* Colonne des Activités (Projets, Factures, Temps) */}
                <div>
                    <h3>Activités Liées</h3>
                    
                    {/* Projets */}
                    <h4>Projets Récents ({projects.length})</h4>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {projects.map(p => (
                            <li key={p.id} style={{ padding: '8px 0', borderBottom: '1px dotted #eee' }}>
                                <Link to={`/projects/${p.id}`}>{p.name}</Link> - Statut: <strong>{p.status}</strong>
                            </li>
                        ))}
                    </ul>

                    {/* Factures */}
                    <h4 style={{ marginTop: '20px' }}>Factures ({invoices.length})</h4>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {invoices.map(i => (
                            <li key={i.id} style={{ padding: '8px 0', borderBottom: '1px dotted #eee' }}>
                                <Link to={`/invoices/${i.id}`}>Facture N° {i.number || i.id}</Link> - Total: 
                                <strong> {i.total_ttc} EUR </strong> - Statut: <span style={{ color: i.status === 'Paid' ? 'green' : 'orange' }}>{i.status}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ClientDetailsPage;