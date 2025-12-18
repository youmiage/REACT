//frontend/src/pages/Tasks/TasksPage.jsx

import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import TaskFormModal from '../../components/task/TaskFormModal';
import TaskKanbanBoard from '../../components/task/TaskKanbanBoard';
import { useLocation } from 'react-router-dom';

const inputStyle = { padding: '8px', border: '1px solid #ccc', borderRadius: '4px' };

const TasksPage = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialProjectId = queryParams.get('projectId');

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        project_id: initialProjectId || '',
        priority: '',
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    // 🔹 Récupération des projets
    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await apiClient.get('/projects', { params: { limit: 100, status: 'Active' } });
                setProjects(response.data.projects);
            } catch (err) {
                console.error("Erreur lors du chargement des projets:", err);
            }
        };
        fetchProjects();
    }, []);

    // 🔹 Récupération des tâches (avec filtre search / project / priority)
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchTasks();
        }, 300); // petit debounce
        return () => clearTimeout(delayDebounceFn);
    }, [filters]);

    const fetchTasks = async () => {
    setLoading(true);
    try {
        const params = {
            search: filters.search,
            project_id: filters.project_id,
            priority: filters.priority,
        };
        const response = await apiClient.get('/tasks', { params });
        console.log("Tâches récupérées :", response.data);
        
        // 🔹 Si le backend renvoie un tableau directement
       setTasks(response.data.tasks);

        // 🔹 Si le backend renvoie { tasks: [...] }, utiliser :
        // setTasks(response.data.tasks);
        
    } catch (error) {
        console.error("Erreur lors de la récupération des tâches:", error);
        setTasks([]);
    } finally {
        setLoading(false);
    }
};

    // 🔹 Gestion filtres
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    // 🔹 Actions Modale
    const handleCreateTask = () => {  console.log("🟢 CLICK CREATE TASK");setEditingTask(null); setIsModalOpen(true); };
    const handleEditTask = (task) => { setEditingTask(task); setIsModalOpen(true); };
    const handleFormSuccess = () => { 
        setIsModalOpen(false);
        fetchTasks(); // Rafraîchir automatiquement
    };
console.log("MODAL STATE:", isModalOpen);
    return (
        <div>
            <h2>Gestion des Tâches (Kanban)</h2>

            {/* Barre de filtres */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        name="search"
                        placeholder="Rechercher par titre..."
                        value={filters.search}
                        onChange={handleFilterChange}
                        style={inputStyle}
                    />
                    <select
                        name="project_id"
                        value={filters.project_id}
                        onChange={handleFilterChange}
                        style={inputStyle}
                    >
                        <option value="">Tous les Projets</option>
                        {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                    <select
                        name="priority"
                        value={filters.priority}
                        onChange={handleFilterChange}
                        style={inputStyle}
                    >
                        <option value="">Toutes les Priorités</option>
                        <option value="High">Haute</option>
                        <option value="Normal">Moyenne</option>
                        <option value="Low">Basse</option>
                    </select>
                </div>

                <button type="button"
                    onClick={handleCreateTask}
                    style={{ padding: '10px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    + Créer une Tâche
                </button>
            </div>

            {/* Kanban */}
            {loading ? (
                <div>Chargement des tâches...</div>
            ) : (
                <TaskKanbanBoard 
                    tasks={tasks} 
                    onTaskUpdated={fetchTasks} 
                    onEditTask={handleEditTask}
                />
            )}

            {/* Modale Formulaire */}
            {isModalOpen && (
                <TaskFormModal 
                    task={editingTask} 
                    projectId={filters.project_id || undefined}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleFormSuccess}
                    
                />
                
            )}
        </div>
    );
};

export default TasksPage;
