//frontend/src/pages/TimeTrackingPage/TimeTrackingPage.jsx

import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import TimerWidget from '../../components/time-tracking/TimerWidget';

// Styles simples
const tableHeaderStyle = { padding: '12px', borderBottom: '2px solid #ccc', textAlign: 'left' };
const tableCellStyle = { padding: '12px', textAlign: 'left', borderBottom: '1px solid #eee' };
const buttonActionStyle = { padding: '5px 10px', marginLeft: '5px', borderRadius: '4px', border: 'none', cursor: 'pointer' };

// Helper pour formater les minutes
const formatMinutesToHours = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${String(minutes).padStart(2, '0')}min`;
};

const TimeTrackingPage = () => {
    const [timeEntries, setTimeEntries] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('day');
    const [manualForm, setManualForm] = useState(null);

    const fetchTimeEntries = async () => {
        setLoading(true);
        try {
            const response = await apiClient.get('/time-entries');
            setTimeEntries(response.data.entries || response.data.timeEntries || []);
        } catch {
            setTimeEntries([]);
        } finally {
            setLoading(false);
        }
    };
    const fetchTasks = async () => {
        try {
            // Appel à votre route GET /api/tasks
            const response = await apiClient.get('/tasks');
           
            setTasks(response.data.tasks || []); 
        } catch {
            setTasks([]);
        }
    };

    useEffect(() => {
        fetchTimeEntries();
        fetchTasks();
    }, []);

    const totalDurationMinutes = timeEntries.reduce((s, e) => s + e.duration_minutes, 0);

    const handleManualChange = (e) => {
        setManualForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleStartManualEntry = (entry = {}) => {
        setManualForm({
            id: entry.id || null,
            task_id: entry.task_id || '',
            duration_minutes: entry.duration_minutes || '',
            notes: entry.description || entry.notes || '',
            date: entry.start_time ? entry.start_time.split('T')[0] : new Date().toISOString().split('T')[0],
        });
    };

    const handleSaveManualEntry = async (e) => {
        e.preventDefault();

        if (!manualForm.task_id || !manualForm.duration_minutes) {
            alert("Veuillez remplir la tâche et la durée.");
            return;
        }

        const selectedTask = tasks.find(t => String(t.id) === String(manualForm.task_id));
        const projectId = selectedTask?.project_id ?? selectedTask?.Project?.id;

        if (!projectId) {
            alert("Impossible de déterminer le projet associé à cette tâche.");
            return;
        }

        const dataToSend = {
            task_id: parseInt(manualForm.task_id),
            project_id: parseInt(projectId),
            duration_minutes: parseInt(manualForm.duration_minutes),
            start_time: `${manualForm.date}T09:00:00.000Z`,
            description: manualForm.notes,
        };

        try {
            if (manualForm.id) {
                await apiClient.put(`/time-entries/${manualForm.id}`, dataToSend);
            } else {
                await apiClient.post('/time-entries', dataToSend);
            }

            setManualForm(null);
            fetchTimeEntries();
        } catch (error) {
            console.error('Error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                headers: error.response?.headers,
            });
            alert(`Erreur: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleDeleteEntry = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette entrée de temps ?")) return;

        await apiClient.delete(`/time-entries/${id}`);
        fetchTimeEntries();
    };

    if (loading) return <div>Chargement du suivi du temps...</div>;

    return (
        <div>
            <h2>Suivi du Temps</h2>

            <TimerWidget onTimeEntrySaved={fetchTimeEntries} />

            {/* Saisie manuelle */}
            <div style={{ marginBottom: 30, padding: 20, background: "#e9ecef", borderRadius: 8 }}>
                <h3>Saisie Manuelle</h3>

                {manualForm ? (
                    <form onSubmit={handleSaveManualEntry} style={{ display: "flex", gap: 15 }}>

                        {/* Champ Tâche */}
                        <div style={{ flex: 2 }}>
                            <label htmlFor="task_id" style={labelStyle}>Tâche *</label>
                            <select
                                id="task_id"
                                name="task_id"
                                value={manualForm.task_id}
                                onChange={handleManualChange}
                                required
                                style={inputStyle}
                            >
                                <option value="">-- Sélectionner une Tâche --</option>
                                {tasks
                                    
                                    
                                    .map(t => (
                                        <option key={t.id} value={t.id}>
                                            [{t.Project?.Client?.name || '—'}] {t.title}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        {/* Durée */}
                        <div style={{ flex: 1 }}>
                            <label htmlFor="duration_minutes" style={labelStyle}>Durée (min) *</label>
                            <input
                                id="duration_minutes"
                                name="duration_minutes"
                                type="number"
                                value={manualForm.duration_minutes}
                                onChange={handleManualChange}
                                required
                                style={inputStyle}
                            />
                        </div>

                        {/* Date */}
                        <div style={{ flex: 1 }}>
                            <label htmlFor="entry_date" style={labelStyle}>Date</label>
                            <input
                                id="entry_date"
                                name="date"
                                type="date"
                                value={manualForm.date}
                                onChange={handleManualChange}
                                style={inputStyle}
                            />
                        </div>

                        <button type="submit" style={{ ...buttonActionStyle, background: "#007bff", color: "white" }}>
                            {manualForm.id ? "Modifier" : "Ajouter"}
                        </button>
                        <button type="button" onClick={() => setManualForm(null)} style={{ ...buttonActionStyle, background: "#6c757d", color: "white" }}>
                            Annuler
                        </button>
                    </form>
                ) : (
                    <button onClick={() => handleStartManualEntry()} style={{ ...buttonActionStyle, background: "#17a2b8", color: "white" }}>
                        + Ajouter une Entrée Manuelle
                    </button>
                )}
            </div>

            {/* Total */}
            <p style={{ fontWeight: "bold", fontSize: "1.2rem" }}>
                Total pour la période: {formatMinutesToHours(totalDurationMinutes)}
            </p>

            {/* Tableau */}
            <table style={{ width: "100%", borderCollapse: "collapse", background: "white" }}>
                <thead>
                    <tr style={{ background: "#f8f9fa" }}>
                        <th style={tableHeaderStyle}>Date / Heure</th>
                        <th style={tableHeaderStyle}>Durée</th>
                        <th style={tableHeaderStyle}>Tâche</th>
                        <th style={tableHeaderStyle}>Projet / Client</th>
                        <th style={tableHeaderStyle}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {timeEntries.map(e => (
                        <tr key={e.id}>
                            <td style={tableCellStyle}>
                                {new Date(e.start_time).toLocaleDateString()}<br />
                                <span style={{ fontSize: "0.9em", color: "#666" }}>
                                    {new Date(e.start_time).toLocaleTimeString()} - {e.end_time ? new Date(e.end_time).toLocaleTimeString() : '--:--:--'}
                                </span>
                            </td>
                            <td style={{ ...tableCellStyle, fontWeight: "bold" }}>{formatMinutesToHours(e.duration_minutes)}</td>
                            <td style={tableCellStyle}>{e.Task?.title || '-'}</td>
                            <td style={tableCellStyle}>
                                {(e.Project?.name || '-') + ' (' + (e.Client?.name || '-') + ')'}
                            </td>
                            <td style={tableCellStyle}>
                                <button
                                    onClick={() => handleStartManualEntry(e)}
                                    style={{ ...buttonActionStyle, background: "#ffc107", color: "white" }}
                                >
                                    Editer
                                </button>
                                <button
                                    onClick={() => handleDeleteEntry(e.id)}
                                    style={{ ...buttonActionStyle, background: "#dc3545", color: "white" }}
                                >
                                    Supprimer
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const labelStyle = { display: "block", marginBottom: 5, fontWeight: "bold", fontSize: "0.9rem" };
const inputStyle = { padding: 8, border: "1px solid #ccc", borderRadius: 4 };

export default TimeTrackingPage;
