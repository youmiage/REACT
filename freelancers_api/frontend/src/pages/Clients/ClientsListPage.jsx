//frontend/src/pages/Clients/ClientsListPages.jsx
import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import ClientFormModal from '../../components/client/ClientFormModal'; 
import { Link } from 'react-router-dom';

const ClientsListPage = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [clientTypeFilter, setClientTypeFilter] = useState('');
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, limit: 10 });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null); // Client à modifier

    const fetchClients = async (page = 1) => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: pagination.limit,
                search: searchQuery,
                type: clientTypeFilter,
            };
            
            const response = await apiClient.get('/clients', { params });
            
            setClients(response.data.clients);
            setPagination({
                page: response.data.currentPage,
                totalPages: response.data.totalPages,
                limit: response.data.limit,
            });
        } catch (error) {
            console.error("Erreur lors de la récupération des clients:", error);
            setClients([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Déclencher la recherche après un court délai pour éviter trop de requêtes
        const delayDebounceFn = setTimeout(() => {
            fetchClients(1);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, clientTypeFilter]); // Re-fetch quand ces filtres changent

    const handleSearchChange = (e) => setSearchQuery(e.target.value);
    const handleTypeFilterChange = (e) => setClientTypeFilter(e.target.value);
    const handlePageChange = (newPage) => fetchClients(newPage);
    
    // Ouvrir le formulaire pour la création
    const handleCreateClient = () => {
        setEditingClient(null);
        setIsModalOpen(true);
    };

    // Ouvrir le formulaire pour la modification
    const handleEditClient = (client) => {
        setEditingClient(client);
        setIsModalOpen(true);
    };
    
    // Fermer et rafraîchir la liste après une action (création/modification)
    const handleFormSuccess = () => {
        setIsModalOpen(false);
        fetchClients(pagination.page); // Rafraîchir la page courante
    };
    
    // Gérer le "Soft Delete"
    const handleDeleteClient = async (clientId) => {
        if (!window.confirm("Êtes-vous sûr de vouloir archiver ce client ?")) return;

        try {
            await apiClient.delete(`/clients/${clientId}`);
            alert("Client archivé avec succès.");
            fetchClients(pagination.page);
        } catch (error) {
            console.error("Erreur lors de l'archivage du client:", error);
            alert("Erreur lors de l'archivage du client.");
        }
    };
    

    if (loading) {
        return <div>Chargement des clients...</div>;
    }

    return (
        <div>
            <h2>Mes Clients ({clients.length} affichés / {pagination.totalItems} total)</h2>
            
            {/* Barre de Filtres et Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                    <input
                        type="text"
                        placeholder="Rechercher par nom..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        style={{ padding: '8px', marginRight: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
                    />
                    <select
                        value={clientTypeFilter}
                        onChange={handleTypeFilterChange}
                        style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                    >
                        <option value="">Tous les Types</option>
                        <option value="Entreprise">Entreprise</option>
                        <option value="Particulier">Particulier</option>
                    </select>
                </div>
                <button 
                    onClick={handleCreateClient}
                    style={{ padding: '10px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    + Ajouter un Client
                </button>
            </div>
            
            {/* Tableau des Clients */}
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
                <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                        <th style={tableHeaderStyle}>Nom</th>
                        <th style={tableHeaderStyle}>Type</th>
                        <th style={tableHeaderStyle}>Contact Email</th>
                        <th style={tableHeaderStyle}>Adresse</th>
                        <th style={tableHeaderStyle}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {clients.map((client) => (
                        <tr key={client.id} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={tableCellStyle}>
                                {/* Lien vers la fiche client (sera à créer) */}
                                <Link to={`/clients/${client.id}`} style={{ textDecoration: 'none', color: '#007bff', fontWeight: 'bold' }}>
                                    {client.name}
                                </Link>
                            </td>
                            <td style={tableCellStyle}>{client.type}</td>
                            <td style={tableCellStyle}>{client.contact_email}</td>
                            <td style={tableCellStyle}>{client.billing_address?.substring(0, 30) + '...'}</td>
                            <td style={tableCellStyle}>
                                <button onClick={() => handleEditClient(client)} style={{ ...actionButtonStyle, background: '#ffc107' }}>
                                    Modifier
                                </button>
                                <button onClick={() => handleDeleteClient(client.id)} style={{ ...actionButtonStyle, background: '#dc3545', marginLeft: '10px' }}>
                                    Archiver
                                </button>
                            </td>
                        </tr>
                    ))}
                    {clients.length === 0 && (
                         <tr><td colSpan="5" style={{ textAlign: 'center', padding: '15px' }}>Aucun client trouvé.</td></tr>
                    )}
                </tbody>
            </table>
            
            {/* Pagination */}
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
                {Array.from({ length: pagination.totalPages }, (_, index) => index + 1).map(page => (
                    <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        disabled={page === pagination.page}
                        style={{ 
                            padding: '8px 12px', 
                            margin: '0 5px', 
                            background: page === pagination.page ? '#007bff' : '#ccc', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        {page}
                    </button>
                ))}
            </div>
            
            {/* Modale du Formulaire */}
            {isModalOpen && (
                <ClientFormModal 
                    client={editingClient} // Pass null for creation
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleFormSuccess}
                />
            )}
        </div>
    );
};

// Styles simples pour le tableau
const tableHeaderStyle = { padding: '15px', borderBottom: '2px solid #ccc', textAlign: 'left' };
const tableCellStyle = { padding: '15px', textAlign: 'left' };
const actionButtonStyle = { padding: '5px 10px', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };

export default ClientsListPage;