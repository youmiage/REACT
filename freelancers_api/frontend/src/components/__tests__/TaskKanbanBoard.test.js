import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TaskKanbanBoard from '../task/TaskKanbanBoard'; 
import apiClient from '../../api/apiClient'; // CHEMIN CORRIGÉ

// Mockez l'API
jest.mock('../../api/apiClient');

// Simuler la date d'aujourd'hui pour le test de retard (12/12/2025)
const MOCK_DATE = '2025-12-12T10:00:00.000Z'; 
global.Date = jest.fn(() => new Date(MOCK_DATE));

// Données mockées
const mockTasks = [
    { id: 1, title: 'Maquette UI/UX', status: 'To Do', priority: 'High', due_date: '2025-12-10T00:00:00.000Z', Project: { name: 'Projet Gamma' } },
    { id: 2, title: 'Développer l\'authentification', status: 'In Progress', priority: 'Medium', due_date: '2026-01-05T00:00:00.000Z', Project: { name: 'Projet Beta' } },
    { id: 3, title: 'Revue de code', status: 'Review', priority: 'Low', due_date: null, Project: { name: 'Projet Alpha' } },
    { id: 4, title: 'Finaliser la facture', status: 'Done', priority: 'Medium', due_date: '2025-12-11T00:00:00.000Z', Project: { name: 'Projet Gamma' } },
    { id: 5, title: 'Écrire les tests unitaires', status: 'In Progress', priority: 'High', due_date: '2026-01-01T00:00:00.000Z', Project: { name: 'Projet Beta' } },
];

const mockOnTaskUpdated = jest.fn();
const mockOnEditTask = jest.fn();

// Utilitaires Drag & Drop
const createMockDataTransfer = () => {
    const data = {};
    return {
        setData: jest.fn((key, value) => { data[key] = String(value); }),
        getData: jest.fn((key) => data[key]),
    };
};
const createDragEvent = (dataTransferObject) => ({
    preventDefault: jest.fn(),
    dataTransfer: dataTransferObject,
});

describe('TaskKanbanBoard Integration Test', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should render tasks grouped in their respective columns', () => {
        render(
            <TaskKanbanBoard 
                tasks={mockTasks} 
                onTaskUpdated={mockOnTaskUpdated} 
                onEditTask={mockOnEditTask} 
            />
        );

        // Vérifier les colonnes
        expect(screen.getByRole('heading', { name: /To Do \(1\)/i })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: /In Progress \(2\)/i })).toBeInTheDocument();

        // Vérifier les tâches
        expect(screen.getByText('Maquette UI/UX')).toBeInTheDocument();

        // Vérifier chaque tâche Projet Beta individuellement
        const taskAuth = screen.getByText('Développer l\'authentification').closest('div');
        expect(taskAuth).toHaveTextContent('Projet Beta');

        const taskTests = screen.getByText('Écrire les tests unitaires').closest('div');
        expect(taskTests).toHaveTextContent('Projet Beta');

        // Vérifier le retard pour Maquette UI/UX
        const taskUIUX = screen.getByText('Maquette UI/UX').closest('div');
        expect(taskUIUX).toHaveTextContent('Échéance: 2025-12-10');
    });

    test('should correctly handle task status update via Drag and Drop (API call)', async () => {
        const dataTransfer = createMockDataTransfer();
        apiClient.put.mockResolvedValue({}); 
        
        render(
            <TaskKanbanBoard 
                tasks={mockTasks} 
                onTaskUpdated={mockOnTaskUpdated} 
                onEditTask={mockOnEditTask} 
            />
        );

        const taskToDrag = screen.getByText('Maquette UI/UX');
        const targetColumn = screen.getByRole('heading', { name: /In Progress/i }).closest('div'); 
        
        fireEvent.dragStart(taskToDrag, createDragEvent(dataTransfer));
        fireEvent.drop(targetColumn, createDragEvent(dataTransfer));

        await waitFor(() => {
            expect(apiClient.put).toHaveBeenCalledWith(
                '/tasks/1', 
                { status: 'In Progress' } 
            );
        });

        expect(mockOnTaskUpdated).toHaveBeenCalledTimes(1);
    });

    test('should NOT call API if task is dropped onto the same column', () => {
        const dataTransfer = createMockDataTransfer();
        
        render(
            <TaskKanbanBoard 
                tasks={mockTasks} 
                onTaskUpdated={mockOnTaskUpdated} 
                onEditTask={mockOnEditTask} 
            />
        );

        const taskToDrag = screen.getByText('Développer l\'authentification');
        const targetColumn = screen.getByRole('heading', { name: /In Progress/i }).closest('div'); 

        fireEvent.dragStart(taskToDrag, createDragEvent(dataTransfer));
        fireEvent.drop(targetColumn, createDragEvent(dataTransfer));
        
        expect(apiClient.put).not.toHaveBeenCalled();
        expect(mockOnTaskUpdated).not.toHaveBeenCalled();
    });
});
