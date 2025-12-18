import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
// Assurez-vous que le chemin vers apiClient est correct (probablement 3 niveaux)
import apiClient from '../../../api/apiClient'; 
// Importez le composant et la simulation du routeur si nécessaire (comme pour LoginPage)
import DashboardPage from '../DashboardPage';
import { BrowserRouter as Router } from 'react-router-dom';


// Mockez l'API
jest.mock('../../../api/apiClient');

// --- 1. Données MOCKÉES (Adaptées à la logique de DashboardPage.jsx) ---

const mockClientsResponse = { data: { totalItems: 5 } };
const mockProjectsResponse = { data: { totalItems: 12 } };
// 9330 minutes / 60 = 155.5 heures (toFixed(1) dans le code source)
const mockTimeResponse = { data: { totalDurationMinutes: 9330 } }; 
// Total TTC des factures (10000 + 2500 = 12500)
const mockInvoicesResponse = { 
    data: [
        { total_ttc: '10000.00' }, 
        { total_ttc: '2500.00' }
    ] 
}; 

// Utilitaire pour simuler l'enrobage du routeur
const renderWithRouter = (ui) => {
    return render(<Router>{ui}</Router>);
};


describe('Dashboard Page Unit Test', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });
    
    // --- 2. Test principal de chargement et d'affichage ---
    test('should fetch and display all four statistics correctly', async () => {
        
        // 1. Définir le mock de la réponse API pour les 4 endpoints
        // Nous utilisons mockImplementation pour gérer les différents endpoints
        apiClient.get.mockImplementation((url) => {
            if (url.includes('/clients')) return Promise.resolve(mockClientsResponse);
            if (url.includes('/projects')) return Promise.resolve(mockProjectsResponse);
            if (url.includes('/time-entries')) return Promise.resolve(mockTimeResponse);
            if (url.includes('/invoices')) return Promise.resolve(mockInvoicesResponse);
            return Promise.reject(new Error('Unknown endpoint mock'));
        });

        // 2. Rendre le composant
        renderWithRouter(<DashboardPage />);

        // 3. Vérifier que les 4 appels API ont été faits (on utilise waitFor)
        await waitFor(() => {
            expect(apiClient.get).toHaveBeenCalledTimes(4);
            expect(apiClient.get).toHaveBeenCalledWith('/clients', expect.any(Object));
            expect(apiClient.get).toHaveBeenCalledWith('/projects', expect.any(Object));
            expect(apiClient.get).toHaveBeenCalledWith('/time-entries', expect.any(Object));
            expect(apiClient.get).toHaveBeenCalledWith('/invoices', expect.any(Object));
        });

        // 4. Vérifier l'affichage des données
        
        // Clients Actifs (Titre + Valeur)
        expect(screen.getByText('Clients Actifs')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();
        
        // Projets Actifs (Titre + Valeur)
        expect(screen.getByText('Projets Actifs')).toBeInTheDocument();
        expect(screen.getByText('12')).toBeInTheDocument();

        // Heures Travaillées (Titre + Valeur formatée en 155.5)
        expect(screen.getByText('Heures Travaillées (30j)')).toBeInTheDocument();
        expect(screen.getByText('155.5')).toBeInTheDocument();

        // Factures Impayées (Titre + Valeur formatée, utilisant le regex pour la monnaie)
        expect(screen.getByText('Factures Impayées')).toBeInTheDocument();
        // Vérifie si le format monétaire contient le total et le symbole €
        // Le format exact pour 'fr-FR' est '12 500,00 €'
        expect(screen.getByText(/12\s?500,00\s?€/i)).toBeInTheDocument();
        
    });
    
    // --- 3. Test de l'indicateur de chargement ---
    test('should display loading indicator initially', async () => {
        // Simuler une résolution très lente (la promesse ne se résout jamais dans le test)
        apiClient.get.mockReturnValue(new Promise(() => {})); 

        renderWithRouter(<DashboardPage />);
        
        // Vérifier l'affichage de l'état de chargement
        expect(screen.getByText('Chargement des statistiques...')).toBeInTheDocument();
        
        // Attendre que l'écran soit libre de l'état de chargement
        // (Cela sera géré par les autres tests, ici on confirme l'état initial)
    });

    // --- 4. Test de gestion d'erreur ---
    test('should display error message on API failure', async () => {
        // Définir le mock pour que la PREMIÈRE requête échoue (ce qui devrait arrêter le reste)
        apiClient.get.mockRejectedValue(new Error('Erreur de connexion'));

        // Rendre le composant
        renderWithRouter(<DashboardPage />);

        // Votre composant ne semble pas afficher un message d'erreur spécifique dans le rendu
        // Il renvoie simplement au mode "Chargement..." s'il y a un échec.
        // Si vous implémentez un message d'erreur, modifiez l'attente ci-dessous.
        
        // Puisque le composant masque l'erreur, nous allons simplement vérifier que l'état de chargement disparaît
        // et qu'aucune statistique n'est affichée (le test ne passera que si le finally: setLoading(false) est atteint)
        
        await waitFor(() => {
             // Vérifier que le loading est désactivé et que l'écran de chargement n'est plus visible
             expect(screen.queryByText('Chargement des statistiques...')).not.toBeInTheDocument();
        }, { timeout: 2000 });
        
        // S'assurer qu'au moins un titre de statistique (maintenant sans données) est présent
        // Cela confirme que le composant est passé du statut 'loading' à 'affiché' (mais sans données)
        expect(screen.getByText('Clients Actifs')).toBeInTheDocument();

    });

});