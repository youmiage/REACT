import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

// Helper pour le formatage monétaire
const formatCurrency = (amount, currency = 'EUR') => {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency,
    }).format(amount);
};

const getStatusColor = (status) => {
    switch(status) {
        case 'Draft': return 'orange';
        case 'Sent': return 'blue';
        case 'Paid': return 'green';
        case 'Late': return 'red';
        default: return 'gray';
    }
};

const InvoiceDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [invoiceData, setInvoiceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchInvoiceDetails = async () => {
            try {
                // L'API /api/invoices/:id retourne la facture complète (lignes incluses)
                const response = await apiClient.get(`/invoices/${id}`);
                setInvoiceData(response.data); 
            } catch (err) {
                console.error(err);
                setError("Impossible de charger les détails de la facture.");
            } finally {
                setLoading(false);
            }
        };

        fetchInvoiceDetails();
    }, [id]);

    if (loading) return <div>Chargement des détails de la facture...</div>;
    if (error) return <div style={{ color: 'red' }}>{error}</div>;
    if (!invoiceData) return <div>Facture non trouvée.</div>;
    
    const { invoice, items } = invoiceData;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', background: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <button onClick={() => navigate('/invoices')} style={{ marginBottom: '20px', padding: '10px', cursor: 'pointer' }}>
                &larr; Retour à la liste
            </button>
            
            <header style={{ borderBottom: '1px solid #ccc', paddingBottom: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1>Facture {invoice.number || 'BROUILLON'}</h1>
                    <p style={{ margin: '5px 0' }}>**Statut:** <strong style={{ color: getStatusColor(invoice.status) }}>{invoice.status}</strong></p>
                    <p style={{ margin: '5px 0' }}>**Date:** {invoice.invoice_date}</p>
                    <p style={{ margin: '5px 0' }}>**Échéance:** {invoice.due_date}</p>
                </div>
                <div>
                    <h4 style={{ margin: '0 0 5px' }}>Facturé à:</h4>
                    <p style={{ margin: 0 }}>**{invoice.Client.name}**</p>
                    <p style={{ margin: 0, fontSize: '0.9em' }}>{invoice.Client.billing_address.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}</p>
                    <p style={{ margin: 0, fontSize: '0.9em' }}>{invoice.Client.contact_email}</p>
                </div>
            </header>
            
            {/* Tableau des Lignes de Facture */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                        <th style={tableHeaderStyle}>Description</th>
                        <th style={{ ...tableHeaderStyle, width: '100px' }}>Qté</th>
                        <th style={{ ...tableHeaderStyle, width: '100px', textAlign: 'right' }}>Prix Unitaire</th>
                        <th style={{ ...tableHeaderStyle, width: '100px', textAlign: 'right' }}>Total HT</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item, index) => (
                        <tr key={index}>
                            <td style={tableCellStyle}>{item.description}</td>
                            <td style={tableCellStyle}>{item.quantity}</td>
                            <td style={{ ...tableCellStyle, textAlign: 'right' }}>{formatCurrency(item.unit_price)}</td>
                            <td style={{ ...tableCellStyle, textAlign: 'right' }}>{formatCurrency(item.total_ht)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            {/* Totaux */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ width: '300px' }}>
                    <div style={totalRowStyle}>
                        <span>Total HT:</span> 
                        <strong>{formatCurrency(invoice.total_ht)}</strong>
                    </div>
                    <div style={totalRowStyle}>
                        <span>TVA ({invoice.tva_rate * 100}%):</span>
                        <strong>{formatCurrency(invoice.total_tva)}</strong>
                    </div>
                    <div style={{ ...totalRowStyle, borderTop: '2px solid #333', fontSize: '1.2rem', padding: '15px 0' }}>
                        <span>Total TTC:</span> 
                        <strong style={{ color: '#007bff' }}>{formatCurrency(invoice.total_ttc)}</strong>
                    </div>
                </div>
            </div>
            
        </div>
    );
};

const totalRowStyle = {
    display: 'flex', 
    justifyContent: 'space-between', 
    padding: '5px 0', 
    borderBottom: '1px dotted #eee', 
    fontSize: '1rem' 
};

export default InvoiceDetailsPage;