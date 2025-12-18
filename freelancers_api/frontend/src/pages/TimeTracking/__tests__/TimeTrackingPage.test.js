import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import TimeTrackingPage from "../TimeTrackingPage.jsx";

// Mock de l'API utilisée dans TimerWidget
jest.mock("../../../api/timeTrackingApi", () => ({
    getTasks: jest.fn(() =>
        Promise.resolve([
            {
                id: 1,
                title: "Design UI",
                duration: 120,
                Project: {
                    id: 44,
                    name: "Website",
                    Client: { name: "Acme" },
                },
            },
        ])
    ),
}));

describe("TimeTrackingPage", () => {
    test("affiche le titre de la page", () => {
        render(<TimeTrackingPage />);
        expect(screen.getByText(/Time Tracking/i)).toBeInTheDocument();
    });

    test("ouvre le formulaire manuel et ajoute une entrée", async () => {
        render(<TimeTrackingPage />);

        // Ouvrir le formulaire manuel
        fireEvent.click(screen.getByText(/Ajouter Manuellement/i));

        // Le formulaire doit apparaître
        const taskSelect = await screen.findByLabelText(/Sélectionner une Tâche/i);
        expect(taskSelect).toBeInTheDocument();

        // Sélectionner la task mockée
        fireEvent.change(taskSelect, { target: { value: "1" } });

        const durationInput = screen.getByLabelText(/Durée/i);
        fireEvent.change(durationInput, { target: { value: "60" } });

        // Ajouter
        fireEvent.click(screen.getByText(/Enregistrer/i));

        // La nouvelle entrée doit apparaître
        expect(await screen.findByText(/Design UI/i)).toBeInTheDocument();
    });

    test("supprime une entrée", async () => {
        render(<TimeTrackingPage />);

        // Ajout d'une entrée
        fireEvent.click(screen.getByText(/Ajouter Manuellement/i));
        fireEvent.change(await screen.findByLabelText(/Sélectionner une Tâche/i), { target: { value: "1" } });
        fireEvent.change(screen.getByLabelText(/Durée/i), { target: { value: "60" } });
        fireEvent.click(screen.getByText(/Enregistrer/i));

        // Vérifier qu'elle s'affiche
        const entry = await screen.findByText(/Design UI/i);
        expect(entry).toBeInTheDocument();

        // Cliquer sur supprimer
        fireEvent.click(screen.getByTestId("delete-entry-0"));

        // L'entrée doit disparaître
        expect(screen.queryByText(/Design UI/i)).toBeNull();
    });
});
