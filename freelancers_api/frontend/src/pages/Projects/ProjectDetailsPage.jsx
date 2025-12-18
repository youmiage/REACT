import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';

// Helper pour formater les minutes en HH:MM
const formatMinutesToHours = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${String(minutes).padStart(2, '0')}min`;
};

const ProjectDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [projectData, setProjectData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProjectDetails = async () => {
            try {
                // L'API /api/projects/:id retourne le projet, les tâches et le temps total
                const response = await apiClient.get(`/projects/${id}`);
                setProjectData(response.data); 
            } catch (err) {
                console.error(err);
                setError("Impossible de charger les détails du projet.");
            } finally {
                setLoading(false);
            }
        };

        fetchProjectDetails();
    }, [id]);

    if (loading) return <div>Chargement des détails du projet...</div>;
    if (error) return <div style={{ color: 'red' }}>{error}</div>;
    if (!projectData) return <div>Projet non trouvé.</div>;
    
    const { project, tasks, total_time_minutes } = projectData;

    return (
        <div>
            <button onClick={() => navigate('/projects')} style={{ marginBottom: '20px', padding: '10px', cursor: 'pointer' }}>
                &larr; Retour à la liste
            </button>
            
            <h2 style={{ borderBottom: '2px solid #ccc', paddingBottom: '10px' }}>Projet : {project.name}</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
                {/* Colonne d'Information & Statistique */}
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
                    <h3>Détails du Projet</h3>
                    <p><strong>Client:</strong> <Link to={`/clients/${project.client_id}`}>{project.Client.name}</Link></p>
                    <p><strong>Statut:</strong> <span style={{ fontWeight: 'bold', color: project.status === 'Active' ? 'green' : 'orange' }}>{project.status}</span></p>
                    <p><strong>Facturation:</strong> {project.billing_type}</p>
                    
                    {project.billing_type === 'Fixed Fee' 
                        ? <p><strong>Montant Forfaitaire:</strong> {parseFloat(project.fixed_amount).toFixed(2)} EUR</p>
                        : <p><strong>Taux Horaire:</strong> {parseFloat(project.hourly_rate).toFixed(2)} EUR/h</p>
                    }
                    
                    <h3 style={{ marginTop: '20px' }}>Temps & Estimation</h3>
                    <p><strong>Temps Total Enregistré:</strong> {formatMinutesToHours(total_time_minutes)}</p>
                    <p><strong>Estimation Reste à Faire:</strong> TBD (basé sur l'agrégation des tâches)</p>
                </div>

                {/* Colonne des Tâches Liées */}
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px' }}>
                    <h3>Liste des Tâches ({tasks.length})</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {tasks.map(task => (
                            <li key={task.id} style={{ padding: '10px 0', borderBottom: '1px dotted #eee', display: 'flex', justifyContent: 'space-between' }}>
                                <span>
                                    <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                                    <span style={{ marginLeft: '10px', fontSize: '0.9em', color: '#666' }}>
                                         (Échéance: {task.due_date || 'N/A'})
                                    </span>
                                </span>
                                <span style={{ fontWeight: 'bold', color: task.status === 'Done' ? 'green' : 'red' }}>
                                    {task.status}
                                </span>
                            </li>
                        ))}
                    </ul>
                    {tasks.length === 0 && <p>Aucune tâche associée à ce projet.</p>}
                    <button 
                        onClick={() => navigate('/tasks?projectId=' + project.id)} 
                        style={{ marginTop: '20px', padding: '10px 15px', background: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Ajouter une Tâche
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProjectDetailsPage;