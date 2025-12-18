import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';

// Composant Card pour les statistiques (simplifié)
const StatCard = ({ title, value, unit }) => (
    <div style={{ 
        padding: '20px', 
        background: 'white', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        textAlign: 'center'
    }}>
        <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: '#666' }}>{title}</h3>
        <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#007bff' }}>
            {value} <span style={{ fontSize: '1rem', fontWeight: 'normal' }}>{unit}</span>
        </p>
    </div>
);


const DashboardPage = () => {
    const [stats, setStats] = useState({ clients: 0, projects: 0, totalHours: 0, unpaidInvoices: 0 });
    const [loading, setLoading] = useState(true);

    // TODO: Définir un endpoint Backend pour les statistiques agrégées du dashboard.
    

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                // 1. Compteur Clients actifs
                const clientsRes = await apiClient.get('/clients', { params: { limit: 1 } });
                
                // 2. Compteur Projets actifs
                const projectsRes = await apiClient.get('/projects', { params: { status: 'Active', limit: 1 } });
                
                // 3. Temps total passé (derniers 30 jours, exemple)
                // Nécessite de filtrer l'API Time-entries
                const today = new Date().toISOString().split('T')[0];
                const lastMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                const timeRes = await apiClient.get('/time-entries', { 
                    params: { start_date: lastMonth, end_date: today } 
                });
                
                // 4. Montant des factures impayées
                const invoicesRes = await apiClient.get('/invoices', { params: { status: 'Sent' } });
                const totalUnpaid = invoicesRes.data.reduce((sum, inv) => sum + parseFloat(inv.total_ttc), 0);
                
                setStats({
                    clients: clientsRes.data.totalItems,
                    projects: projectsRes.data.totalItems,
                    totalHours: (timeRes.data.totalDurationMinutes / 60).toFixed(1), // Convertir en heures
                    unpaidInvoices: totalUnpaid.toFixed(2),
                });
                
            } catch (error) {
                console.error("Erreur lors de la récupération des données du tableau de bord:", error);
                // Gérer l'erreur (ex: afficher un message)
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);
    
    // Fonction utilitaire pour le formatage monétaire (à mettre dans utils en V2)
    const formatCurrency = (amount, currency = 'EUR') => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };


    if (loading) {
        return <div>Chargement des statistiques...</div>;
    }

    return (
        <div>
            <h2>Tableau de Bord</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '40px' }}>
                <StatCard title="Clients Actifs" value={stats.clients} unit="Clients" />
                <StatCard title="Projets Actifs" value={stats.projects} unit="Projets" />
                <StatCard title="Heures Travaillées (30j)" value={stats.totalHours} unit="Heures" />
                <StatCard title="Factures Impayées" value={formatCurrency(stats.unpaidInvoices)} unit="" />
            </div>

            {/* TODO: Ajouter les widgets suivants basés sur le cahier des charges */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
                    <h3>Prochaines Échéances (Tâches)</h3>
                    <p>Liste des tâches à faire aujourd'hui/cette semaine (appel à /api/tasks).</p>
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
                    <h3>Dernières Activités (Entrées de Temps)</h3>
                    <p>Liste des dernières entrées de temps (appel à /api/time-entries).</p>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;