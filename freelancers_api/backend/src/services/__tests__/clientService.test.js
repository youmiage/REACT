// Simuler les modèles Sequelize/Prisma
const mockClientModel = {
    create: jest.fn(),
    findByPk: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    // Mock pour le soft delete
    destroy: jest.fn(), 
};

// Simuler le ClientService (qui dépend de mockClientModel)
const ClientService = {
    createClient: async (data) => {
        if (!data.name) throw new Error("Name is required");
        return mockClientModel.create(data);
    },
    updateClient: async (clientId, data) => {
        const client = await mockClientModel.findByPk(clientId);
        if (!client) throw new Error("Client not found");
        return mockClientModel.update(data, { where: { id: clientId } });
    },
    // ... autres méthodes
};


describe('ClientService Unit Tests', () => {
    // Réinitialiser les mocks avant chaque test
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should successfully create a client', async () => {
        const clientData = { name: 'Acme Corp', type: 'Entreprise', contact_email: 'contact@acme.com' };
        // Définir la valeur de retour du mock pour `create`
        mockClientModel.create.mockResolvedValue({ id: 1, ...clientData });

        const client = await ClientService.createClient(clientData);

        expect(client.name).toBe('Acme Corp');
        expect(mockClientModel.create).toHaveBeenCalledTimes(1);
        expect(mockClientModel.create).toHaveBeenCalledWith(clientData);
    });

    test('should throw an error if client name is missing', async () => {
        const clientData = { contact_email: 'contact@acme.com' };

        await expect(ClientService.createClient(clientData)).rejects.toThrow("Name is required");
        expect(mockClientModel.create).not.toHaveBeenCalled();
    });

    test('should update a client successfully', async () => {
        const clientId = 1;
        const updateData = { contact_name: 'John Doe' };
        
        // Simuler que le client existe
        mockClientModel.findByPk.mockResolvedValue({ id: clientId, name: 'Old Name' });
        // Simuler la mise à jour réussie
        mockClientModel.update.mockResolvedValue([1]); // [1] indique 1 ligne affectée

        await ClientService.updateClient(clientId, updateData);

        expect(mockClientModel.findByPk).toHaveBeenCalledWith(clientId);
        expect(mockClientModel.update).toHaveBeenCalledWith(updateData, { where: { id: clientId } });
    });
});