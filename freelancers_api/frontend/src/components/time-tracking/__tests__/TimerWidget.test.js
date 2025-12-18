import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import TimerWidget from '../TimerWidget';
import apiClient from '../../../api/apiClient';

jest.mock('../../../api/apiClient');
jest.useFakeTimers();

const mockTasks = [
  { id: 1, title: 'Dev Auth', Project: { Client: { name: 'Client A' }, name: 'Project X' } },
  { id: 2, title: 'Write Documentation', Project: { Client: { name: 'Client B' }, name: 'Project Y' } },
];

const onTimeEntrySavedMock = jest.fn();

describe('TimerWidget Unit Test', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    apiClient.get.mockResolvedValue({ data: { tasks: mockTasks } });
  });

  test('should start and stop the timer successfully', async () => {

    // 🔥 Rendu avec act() pour éviter le warning "not wrapped in act"
    await act(async () => {
      render(<TimerWidget onTimeEntrySaved={onTimeEntrySavedMock} />);
    });

    // Attendre que les tâches soient chargées
    await waitFor(() => {
      expect(screen.getByText(/-- Sélectionner une Tâche --/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /démarrer/i })).toBeDisabled();
    });

    // ---- START TIMER ----

    // 1️⃣ Sélectionner une tâche
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } });

    // 2️⃣ Mock du POST avant clic
    apiClient.post.mockResolvedValue({
      data: { id: 99, start_time: new Date().toISOString() }
    });

    // 3️⃣ Démarrer (doit être dans act)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /démarrer/i }));
    });

    // 4️⃣ Vérifier que le POST a été appelé
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: /arrêter/i })).toBeInTheDocument();
    });

    // ---- RUN TIMER ----

    // 5️⃣ Avancer le temps de 5 secondes
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    await waitFor(() => {
      expect(screen.getByText('00:00:05')).toBeInTheDocument();
    });

    // ---- STOP TIMER ----

    // 6️⃣ Préparer mock PUT
    apiClient.put.mockResolvedValue({});

    // 7️⃣ Arrêter (dans act)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /arrêter/i }));
    });

    // 8️⃣ Vérifier l'appel PUT
    await waitFor(() => {
      expect(apiClient.put).toHaveBeenCalledWith(
        '/time-entries/99',
        expect.objectContaining({
          duration_minutes: 1, // 5 sec arrondi
          end_time: expect.any(String),
        })
      );

      expect(onTimeEntrySavedMock).toHaveBeenCalledTimes(1);
    });

    // 9️⃣ Affichage réinitialisé
    expect(screen.getByText('00:00:00')).toBeInTheDocument();
  });
});
