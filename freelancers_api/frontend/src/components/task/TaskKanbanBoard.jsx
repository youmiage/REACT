//src/components/tasks/TaskKanbanBoard.jsx
import React from 'react';
import apiClient from '../../api/apiClient';

// Statuts des tâches pour les colonnes
const TASK_STATUSES = ['To Do', 'In Progress', 'Review', 'Done'];

// Styles simples pour le Kanban
const kanbanBoardStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${TASK_STATUSES.length}, 1fr)`,
    gap: '20px',
    marginTop: '20px',
};
const columnStyle = {
    background: '#f4f7f6',
    padding: '15px',
    borderRadius: '8px',
    minHeight: '400px',
};
const cardStyle = {
    background: 'white',
    padding: '15px',
    marginBottom: '10px',
    borderRadius: '6px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    cursor: 'grab',
};

// Composant Carte de Tâche
const TaskCard = ({ task, onEdit, onDragStart }) => {
    const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'Done';
    const priorityColor = { 'High': 'red', 'Medium': 'orange', 'Low': 'green' };

    return (
        <div 
            style={{ ...cardStyle, borderLeft: `5px solid ${priorityColor[task.priority]}` }}
            draggable 
            onDragStart={(e) => onDragStart(e, task)}
        >
            <h4 style={{ margin: '0 0 5px', fontSize: '1rem' }}>
                <a href="#" onClick={(e) => { e.preventDefault(); onEdit(task); }} style={{ textDecoration: 'none', color: '#007bff' }}>
                    {task.title}
                </a>
            </h4>
            <p style={{ margin: '0 0 5px', fontSize: '0.9rem', color: '#666' }}>
                Projet: {task.Project?.name}
            </p>
            {task.due_date && (
                <p style={{ margin: 0, fontSize: '0.8rem', color: isOverdue ? 'red' : '#333' }}>
                    Échéance: {task.due_date.split('T')[0]}
                </p>
            )}
        </div>
    );
};


const TaskKanbanBoard = ({ tasks = [], onTaskUpdated, onEditTask }) => {

    // Gestion du Drag & Drop
    const handleDragStart = (e, task) => {
        // Stocker l'ID de la tâche et son statut initial
        e.dataTransfer.setData("taskId", task.id);
        e.dataTransfer.setData("currentStatus", task.status);
    };

    const handleDragOver = (e) => {
        e.preventDefault(); // Autorise le drop
    };

    const handleDrop = async (e, newStatus) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData("taskId");
        const currentStatus = e.dataTransfer.getData("currentStatus");

        if (currentStatus === newStatus) return; 

        try {
            // Mise à jour de la tâche via l'API (changement de statut)
            await apiClient.put(`/tasks/${taskId}`, { status: newStatus });
            // Notifier le composant parent pour rafraîchir la liste
            onTaskUpdated(); 
        } catch (error) {
            console.error("Erreur lors du changement de statut:", error);
            alert("Erreur lors de la mise à jour du statut de la tâche.");
        }
    };
    
    // Regrouper les tâches par statut
   const safeTasks = Array.isArray(tasks) ? tasks : [];

const tasksByStatus = TASK_STATUSES.reduce((acc, status) => {
    acc[status] = safeTasks.filter(task => task?.status === status);
    return acc;
}, {});


    return (
        <div style={kanbanBoardStyle}>
            {TASK_STATUSES.map(status => (
                <div 
                    key={status}
                    style={columnStyle}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, status)}
                >
                    <h3 style={{ marginTop: 0, borderBottom: '2px solid #ccc', paddingBottom: '10px' }}>
                        {status} ({tasksByStatus[status].length})
                    </h3>
                    {tasksByStatus[status].map(task => (
                        <TaskCard 
                            key={task.id} 
                            task={task} 
                            onEdit={onEditTask} 
                            onDragStart={handleDragStart} 
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

export default TaskKanbanBoard;