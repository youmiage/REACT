import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import InvoiceFormModal from '../../components/invoice/InvoiceFormModal'; 
import { Link } from 'react-router-dom';

// Helper pour le formatage monétaire
const formatCurrency = (amount, currency = 'EUR') => {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency,
    }).format(amount);
};

// Styles
const tableHeaderStyle = { padding: '15px', borderBottom: '2px solid #ccc', textAlign: 'left' };
const tableCellStyle = { padding: '15px', textAlign: 'left', borderBottom: '1px solid #eee' };
const actionButtonStyle = { padding: '5px 10px', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginLeft: '5px' };
const inputStyle = { padding: '8px', border: '1px solid #ccc', borderRadius: '4px' };

const getStatusColor = (status) => {
    switch(status) {
        case 'Draft': return 'orange';
        case 'Sent': return 'blue';
        case 'Paid': return 'green';
        case 'Late': return 'red';
        default: return 'gray';
    }
};

const InvoicesPage = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ 
        status: 'Draft,Sent', // Afficher brouillons et envoyées par défaut
        client_id: '',
    });
    const [clients, setClients] = useState([]); // Pour le filtre client
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Fetch clients
     useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await apiClient.get('/clients', { params: { limit: 100 } }); 
                setClients(response.data.clients);
            } catch (err) {
                console.error("Erreur lors du chargement des clients:", err);
            }
        };
        fetchClients();
    }, []);


    const fetchInvoices = async () => {
        setLoading(true);
        try {
            const params = {
                status: filters.status,
                client_id: filters.client_id,
                limit: 100, // On suppose pas trop de factures à lister
            };
            
            const response = await apiClient.get('/invoices', { params });
            setInvoices(response.data); // L'API /invoices retourne directement la liste
        } catch (error) {
            console.error("Erreur lors de la récupération des factures:", error);
            setInvoices([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, [filters]); 

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };
    
    const handleFormSuccess = () => { 
        setIsModalOpen(false); 
        fetchInvoices(); 
    };
    
    // Changement de statut de la facture (ex: Sent -> Paid)
    const handleUpdateStatus = async (invoiceId, newStatus) => {
        if (!window.confirm(`Voulez-vous vraiment changer le statut de la facture à ${newStatus} ?`)) return;
        
        try {
             await apiClient.put(`/invoices/${invoiceId}`, { status: newStatus });
             alert(`Statut mis à jour à ${newStatus}.`);
             fetchInvoices();
        } catch (error) {
            alert("Erreur lors de la mise à jour du statut.");
        }
    };


    if (loading) {
        return <div>Chargement des factures...</div>;
    }

    return (
        <div>
            <h2>Facturation</h2>
            
            {/* Barre de Filtres et Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <select
                        name="status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        style={inputStyle}
                    >
                        <option value="Draft,Sent">Actives (Brouillon/Envoyée)</option>
                        <option value="Draft">Brouillon</option>
                        <option value="Sent">Envoyée</option>
                        <option value="Paid">Payée</option>
                        <option value="Late">En Retard</option>
                        <option value="">Tous les Statuts</option>
                    </select>
                    <select
                        name="client_id"
                        value={filters.client_id}
                        onChange={handleFilterChange}
                        style={inputStyle}
                    >
                        <option value="">Tous les Clients</option>
                        {clients.map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    style={{ padding: '10px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    + Générer une Facture
                </button>
            </div>
            
            {/* Tableau des Factures */}
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
                <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                        <th style={tableHeaderStyle}>N° Facture</th>
                        <th style={tableHeaderStyle}>Client</th>
                        <th style={tableHeaderStyle}>Date Facture / Échéance</th>
                        <th style={tableHeaderStyle}>Montant TTC</th>
                        <th style={tableHeaderStyle}>Statut</th>
                        <th style={tableHeaderStyle}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.map((invoice) => (
                        <tr key={invoice.id}>
                            <td style={tableCellStyle}>
                                <Link to={`/invoices/${invoice.id}`} style={{ textDecoration: 'none', color: '#007bff', fontWeight: 'bold' }}>
                                    {invoice.number || `BROUILLON #${invoice.id}`}
                                </Link>
                            </td>
                            <td style={tableCellStyle}>{invoice.Client.name}</td>
                            <td style={tableCellStyle}>
                                Facturée: {invoice.invoice_date} <br/>
                                <span style={{ color: invoice.status === 'Sent' && new Date(invoice.due_date) < new Date() ? 'red' : '#666' }}>
                                    Échéance: {invoice.due_date}
                                </span>
                            </td>
                            <td style={{ ...tableCellStyle, fontWeight: 'bold' }}>{formatCurrency(invoice.total_ttc)}</td>
                            <td style={tableCellStyle}>
                                <span style={{ color: getStatusColor(invoice.status), fontWeight: 'bold' }}>{invoice.status}</span>
                            </td>
                            <td style={tableCellStyle}>
                                {invoice.status === 'Draft' && (
                                    <button onClick={() => handleUpdateStatus(invoice.id, 'Sent')} style={{ ...actionButtonStyle, background: 'blue' }}>
                                        Envoyer
                                    </button>
                                )}
                                {invoice.status === 'Sent' && (
                                    <button onClick={() => handleUpdateStatus(invoice.id, 'Paid')} style={{ ...actionButtonStyle, background: 'green' }}>
                                        Marquer Payée
                                    </button>
                                )}
                                <Link to={`/invoices/${invoice.id}`} style={{ ...actionButtonStyle, background: '#6c757d', textDecoration: 'none' }}>
                                    Voir
                                </Link>
                            </td>
                        </tr>
                    ))}
                    {invoices.length === 0 && (
                         <tr><td colSpan="6" style={{ textAlign: 'center', padding: '15px' }}>Aucune facture trouvée.</td></tr>
                    )}
                </tbody>
            </table>

            {/* Modale de génération */}
            {isModalOpen && (
                <InvoiceFormModal 
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleFormSuccess}
                />
            )}
        </div>
    );
};

export default InvoicesPage;