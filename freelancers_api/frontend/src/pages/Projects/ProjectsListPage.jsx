//src/pages/Projects/ProjectsListPage.jsx
import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import ProjectFormModal from '../../components/project/ProjectFormModal'; 
import { Link } from 'react-router-dom';

const ProjectsListPage = () => {
    const [projects, setProjects] = useState([]);
    const [clients, setClients] = useState([]); // Liste des clients pour le filtre
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ 
        search: '', 
        client_id: '', 
        status: 'Active',
        page: 1, 
        limit: 10 
    });
    const [pagination, setPagination] = useState({ totalPages: 1, totalItems: 0 });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState(null); 

    // 1. Fetch Clients (pour le filtre)
    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await apiClient.get('/clients', { params: { limit: 100 } }); 
                setClients(response.data.clients);
            } catch (err) {
                console.error("Erreur lors du chargement des clients pour le filtre:", err);
            }
        };
        fetchClients();
    }, []);

    // 2. Fetch Projects (avec debouncing pour la recherche)
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchProjects(filters.page);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [filters.search, filters.client_id, filters.status, filters.page]); 

    const fetchProjects = async (page) => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: filters.limit,
                search: filters.search,
                client_id: filters.client_id,
                status: filters.status,
            };
            
            const response = await apiClient.get('/projects', { params });
            
            setProjects(response.data.projects);
            setPagination({
                totalPages: response.data.totalPages,
                totalItems: response.data.totalItems,
            });
            setFilters(prev => ({ ...prev, page: response.data.currentPage }));

        } catch (error) {
            console.error("Erreur lors de la récupération des projets:", error);
            setProjects([]);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value, page: 1 })); // Réinitialiser à la page 1 si filtre change
    };
    
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setFilters(prev => ({ ...prev, page: newPage }));
        }
    };
    
    // Actions Modale
    const handleCreateProject = () => { setEditingProject(null); setIsModalOpen(true); };
    const handleEditProject = (project) => { setEditingProject(project); setIsModalOpen(true); };
    const handleFormSuccess = () => { setIsModalOpen(false); fetchProjects(filters.page); };
    
    // Changement de statut (ex: passage à 'Completed')
    const handleChangeStatus = async (projectId, newStatus) => {
        if (!window.confirm(`Voulez-vous vraiment changer le statut du projet à ${newStatus} ?`)) return;
        try {
             await apiClient.put(`/projects/${projectId}`, { status: newStatus });
             alert(`Statut mis à jour à ${newStatus}.`);
             fetchProjects(filters.page);
        } catch (error) {
            alert("Erreur lors de la mise à jour du statut.");
        }
    };


    if (loading) {
        return <div>Chargement des projets...</div>;
    }

    return (
        <div>
            <h2>Mes Projets ({pagination.totalItems} trouvés)</h2>
            
            {/* Barre de Filtres et Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        name="search"
                        placeholder="Rechercher par nom..."
                        value={filters.search}
                        onChange={handleFilterChange}
                        style={inputStyle}
                    />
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
                     <select
                        name="status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        style={inputStyle}
                    >
                        <option value="Active">Actif</option>
                        <option value="Paused">En Pause</option>
                        <option value="Completed">Terminé</option>
                        <option value="">Tous les Statuts</option>
                    </select>
                </div>
                <button 
                    onClick={handleCreateProject}
                    style={{ padding: '10px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    + Créer un Projet
                </button>
            </div>
            
            {/* Tableau des Projets */}
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
                <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                        <th style={tableHeaderStyle}>Nom / Client</th>
                        <th style={tableHeaderStyle}>Facturation</th>
                        <th style={tableHeaderStyle}>Statut</th>
                        <th style={tableHeaderStyle}>Date Fin Estimée</th>
                        <th style={tableHeaderStyle}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.map((project) => (
                        <tr key={project.id} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={tableCellStyle}>
                                <Link to={`/projects/${project.id}`} style={{ textDecoration: 'none', color: '#007bff', fontWeight: 'bold' }}>
                                    {project.name}
                                </Link>
                                <br />
                                <span style={{ fontSize: '0.9em', color: '#666' }}>{project.Client.name}</span>
                            </td>
                            <td style={tableCellStyle}>
                                {project.billing_type === 'Fixed Fee' 
                                    ? `Forfait: ${parseFloat(project.fixed_amount).toFixed(2)}€`
                                    : `Taux: ${parseFloat(project.hourly_rate).toFixed(2)}€/h`}
                            </td>
                            <td style={tableCellStyle}>
                                <span style={{ color: getStatusColor(project.status), fontWeight: 'bold' }}>{project.status}</span>
                            </td>
                            <td style={tableCellStyle}>{project.end_date_estimated || 'N/A'}</td>
                            <td style={tableCellStyle}>
                                <button onClick={() => handleEditProject(project)} style={{ ...actionButtonStyle, background: '#ffc107' }}>
                                    Modifier
                                </button>
                                {project.status !== 'Completed' && (
                                    <button onClick={() => handleChangeStatus(project.id, 'Completed')} style={{ ...actionButtonStyle, background: '#17a2b8', marginLeft: '10px' }}>
                                        Terminer
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                    {projects.length === 0 && (
                         <tr><td colSpan="5" style={{ textAlign: 'center', padding: '15px' }}>Aucun projet trouvé.</td></tr>
                    )}
                </tbody>
            </table>
            
            {/* Pagination */}
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
                {Array.from({ length: pagination.totalPages }, (_, index) => index + 1).map(page => (
                    <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        disabled={page === filters.page}
                        style={{ ...actionButtonStyle, background: page === filters.page ? '#007bff' : '#ccc', margin: '0 5px' }}
                    >
                        {page}
                    </button>
                ))}
            </div>

            {/* Modale du Formulaire */}
            {isModalOpen && (
                <ProjectFormModal 
                    project={editingProject} 
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleFormSuccess}
                />
            )}
        </div>
    );
};

// Utils style
const tableHeaderStyle = { padding: '15px', borderBottom: '2px solid #ccc', textAlign: 'left' };
const tableCellStyle = { padding: '15px', textAlign: 'left' };
const actionButtonStyle = { padding: '5px 10px', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const inputStyle = { padding: '8px', border: '1px solid #ccc', borderRadius: '4px' };

const getStatusColor = (status) => {
    switch(status) {
        case 'Active': return 'green';
        case 'Paused': return 'orange';
        case 'Completed': return 'gray';
        default: return 'black';
    }
};

export default ProjectsListPage;