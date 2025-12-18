// frontend/src/components/time-tracking/TimerWidget.jsx
import React, { useState, useEffect, useRef } from 'react';
import apiClient from '../../api/apiClient';

// Styles utilitaires
const buttonStyle = {
    padding: '10px 15px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
};
const selectStyle = {
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    marginRight: '10px',
    width: '320px',
};
const infoStyle = {
    color: '#666',
    fontSize: '0.9rem',
    marginTop: '5px',
};

// Formater le temps écoulé (secondes) en HH:MM:SS
const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
        .map(v => String(v).padStart(2, '0'))
        .join(':');
};

const TimerWidget = ({ onTimeEntrySaved }) => {
    const [tasks, setTasks] = useState([]);          
    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [isRunning, setIsRunning] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [currentEntryId, setCurrentEntryId] = useState(null);
    const [info, setInfo] = useState('');
    const intervalRef = useRef(null);

    // Sécurité ABSOLUE pour le render
    const safeTasks = Array.isArray(tasks) ? tasks : [];

    // Charger les tâches actives au montage
    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await apiClient.get('/tasks', {
                    params: {
                        status: 'To Do,In Progress',
                        limit: 100,
                    },
                });

                setTasks(
                    Array.isArray(response?.data?.tasks)
                        ? response.data.tasks
                        : []
                );
            } catch (err) {
                console.error('Erreur de chargement des tâches:', err);
                setTasks([]); 
            }
        };

        fetchTasks();
    }, []);

    // Gestion du chronomètre
    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        } else if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning]);

    // Démarrer le minuteur
   const handleStart = async () => {
    if (!selectedTaskId) {
        alert('Veuillez sélectionner une tâche.');
        return;
    }

    // 🔎 retrouver la tâche sélectionnée
    const selectedTask = safeTasks.find(
        (t) => t.id === Number(selectedTaskId)
    );

    if (!selectedTask || !selectedTask.project_id) {
        alert("Projet introuvable pour cette tâche.");
        return;
    }

    try {
        // CORRECTION CRUCIALE : Changement du payload et de l'endpoint
        const payload = {
            project_id: selectedTask.project_id,   
            task_id: selectedTask.id, // On envoie l'ID de la tâche
            // Description optionnelle si besoin
            description: `Début de ${selectedTask.title}`, 
        };

        console.log("📤 TIME ENTRY START PAYLOAD:", payload);

        // APPEL À LA NOUVELLE ROUTE : /time-entries/start
        const response = await apiClient.post('/time-entries/start', payload); 

        setCurrentEntryId(response.data.id);
        setElapsedTime(0);
        setIsRunning(true);
        setInfo('Minuteur démarré.');
    } catch (error) {
        console.error(
            'Erreur au démarrage:',
            error.response?.data || error
        );
        setInfo(`Erreur au démarrage du minuteur: ${error.response?.data?.message || 'Erreur inconnue'}`);
    }
};


    // Arrêter le minuteur
    const handleStop = async () => {
        if (!currentEntryId) return;

        try {
            // CORRECTION : Utilisation de l'endpoint /stop
            await apiClient.put(`/time-entries/${currentEntryId}/stop`, {
                // end_time et duration_minutes sont gérés par le backend stopTimer
            });

            setIsRunning(false);
            setCurrentEntryId(null);
            setElapsedTime(0);
            setInfo('Temps enregistré avec succès.');

            if (typeof onTimeEntrySaved === 'function') {
                onTimeEntrySaved();
            }
        } catch (error) {
            console.error('Erreur à l’arrêt:', error);
            setInfo('Erreur lors de la sauvegarde.');
        }
    };

    return (
        <div
            style={{
                background: 'white',
                padding: '20px',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                marginBottom: '30px',
            }}
        >
            <h3>Widget de Suivi du Temps</h3>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                <select
                    value={selectedTaskId}
                    onChange={(e) => setSelectedTaskId(e.target.value)}
                    disabled={isRunning}
                    style={selectStyle}
                >
                    <option value="">-- Sélectionner une tâche --</option>

                    {safeTasks.map(task => (
                        <option key={task.id} value={task.id}>
                            {task.Project?.name || 'Projet ?'} - {task.title}
                        </option>
                    ))}
                </select>

                <div
                    style={{
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        margin: '0 20px',
                        color: isRunning ? 'red' : '#333',
                    }}
                >
                    {formatTime(elapsedTime)}
                </div>

                {!isRunning ? (
                    <button
                        onClick={handleStart}
                        disabled={!selectedTaskId}
                        style={{ ...buttonStyle, background: '#28a745', color: 'white' }}
                    >
                        ▶️ Démarrer
                    </button>
                ) : (
                    <button
                        onClick={handleStop}
                        style={{ ...buttonStyle, background: '#dc3545', color: 'white' }}
                    >
                        ⏹️ Arrêter
                    </button>
                )}
            </div>

            {info && <p style={infoStyle}>{info}</p>}
        </div>
    );
};

export default TimerWidget;