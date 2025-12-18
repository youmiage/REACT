import apiClient from "./apiClient";

// Récupérer la liste des tâches pour le time tracking
export const fetchTasks = async () => {
    const res = await apiClient.get("/tasks");
    return res.data;
};

// Démarrer un timer pour une tâche
export const startTimer = async (taskId) => {
    const res = await apiClient.post(`/time/start`, { taskId });
    return res.data;
};

// Arrêter le timer
export const stopTimer = async (taskId) => {
    const res = await apiClient.post(`/time/stop`, { taskId });
    return res.data;
};
