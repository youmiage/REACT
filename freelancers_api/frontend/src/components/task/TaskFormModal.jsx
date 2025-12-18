import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';

const modalOverlayStyle = { /* ... styles ... */ };
const modalContentStyle = { 
    background: 'white', padding: '30px', borderRadius: '8px', width: '550px', 
    maxHeight: '80vh', overflowY: 'auto', position: 'relative'
};
const formGroupStyle = { marginBottom: '15px' };
const labelStyle = { display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' };
const inputStyle = { width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' };

const TaskFormModal = ({ task, projectId, onClose, onSuccess }) => {
    const isEditing = !!task;
    const [projects, setProjects] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        project_id: projectId || '',
        status: 'To Do',
        priority: 'Normal',
        due_date: '',
        ...task,
        due_date: task?.due_date ? task.due_date.split('T')[0] : '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await apiClient.get('/projects', { params: { limit: 100, status: 'Active' } }); 
                setProjects(response.data.projects);
                if (projectId && !formData.project_id) {
                     setFormData(prev => ({ ...prev, project_id: projectId }));
                }
            } catch (err) {
                console.error("Erreur lors de la récupération des projets:", err);
                setError("Impossible de charger la liste des projets.");
            }
        };
        fetchProjects();
    }, [projectId, formData.project_id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!formData.project_id) {
            setError("Veuillez sélectionner un projet.");
            setLoading(false);
            return;
        }

        try {
            //  ENVOYER TOUS LES CHAMPS (y compris 'status')
            const dataToSend = {
                ...formData,
                project_id: parseInt(formData.project_id),
            };

            if (isEditing) {
                await apiClient.put(`/tasks/${task.id}`, dataToSend);
                alert('Tâche mise à jour avec succès !');
            } else {
                await apiClient.post('/tasks', dataToSend);
                console.log("📤 DATA ENVOYÉE AU BACKEND :", dataToSend);
                alert('Tâche créée avec succès !');
            }
            onSuccess();
        } catch (err) {
            console.error(err.response?.data);
            setError(err.response?.data?.message || `Erreur lors de ${isEditing ? 'la modification' : 'la création'} de la tâche.`);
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
                <h3>{isEditing ? `Modifier la Tâche : ${task.title}` : "Créer une Nouvelle Tâche"}</h3>
                <form onSubmit={handleSubmit}>
                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Titre de la Tâche *</label>
                        <input name="title" type="text" value={formData.title} onChange={handleChange} required style={inputStyle} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Projet *</label>
                            <select name="project_id" value={formData.project_id} onChange={handleChange} required style={inputStyle}>
                                <option value="">-- Sélectionner un projet --</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.Client.name})</option>
                                ))}
                            </select>
                        </div>

                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Date d'Échéance</label>
                            <input name="due_date" type="date" value={formData.due_date} onChange={handleChange} style={inputStyle} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Statut *</label>
                            <select name="status" value={formData.status} onChange={handleChange} required style={inputStyle}>
                                <option value="To Do">À Faire</option>
                                <option value="In Progress">En Cours</option>
                                <option value="Review">En Revue</option>
                                <option value="Done">Terminé</option>
                            </select>
                        </div>

                        <div style={formGroupStyle}>
                            <label style={labelStyle}>Priorité *</label>
                            <select name="priority" value={formData.priority} onChange={handleChange} required style={inputStyle}>
                                <option value="High">Haute</option>
                                <option value="Normal">Moyenne</option>
                                <option value="Low">Basse</option>
                            </select>
                        </div>
                    </div>

                    <div style={formGroupStyle}>
                        <label style={labelStyle}>Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} style={inputStyle} rows="4"></textarea>
                    </div>

                    {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}

                    <button type="submit" disabled={loading} style={{ ...inputStyle, padding: '10px 15px', background: '#007bff', color: 'white', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '20px' }}>
                        {loading ? 'Envoi en cours...' : (isEditing ? 'Sauvegarder la Tâche' : 'Créer la Tâche')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TaskFormModal;
