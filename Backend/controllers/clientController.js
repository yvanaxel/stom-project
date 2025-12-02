const Client = require('../models/Clients');
const logActivity = require("../utils/logger")

// @desc    Get all clients
// @route   GET /api/clients
// @access  Private
 const getClients = async (req, res) => {
  try {
    const { status, loyaltyTier, search } = req.query;
    const query = {};

    if (status) query.status = status;
    if (loyaltyTier) query.loyaltyTier = loyaltyTier;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const clients = await Client.find({user: req.user.id}).sort('-createdAt');
    res.json(clients);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get single client
// @route   GET /api/clients/:id
// @access  Private
const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json(client);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create client
// @route   POST /api/clients
// @access  Private
const createClient = async (req, res) => {
  try {
    const { name, email, phone, address, company, loyaltyPoints, status, notes } = req.body;

    // Check if client already exists
    const existingClient = await Client.findOne({ email });
    if (existingClient) {
      return res.status(400).json({ message: 'Client with this email already exists' });
    }

    const client = new Client({
      name,
      email,
      phone,
      address,
      company,
      loyaltyPoints: loyaltyPoints || 0,
      status: status || 'active',
      notes,
      user: req.user.id
    });

    const createdClient = await client.save();
        await logActivity({
          actionType: "CREATE",
          entity: "Client",
          entityId: client._id,
          description: `Created Client ${client.name}`,
          dataSnapshot: client.toObject(),
          user: req.user.id,
        });
    res.status(201).json(createdClient);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update client
// @route   PUT /api/clients/:id
// @access  Private
const updateClient = async (req, res) => {
  try {
    const { name, email, phone, address, company, loyaltyPoints, status, notes } = req.body;

    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Check if email is being changed to one that already exists
    if (email && email !== client.email) {
      const existingClient = await Client.findOne({ email });
      if (existingClient) {
        return res.status(400).json({ message: 'Client with this email already exists' });
      }
    }

    client.name = name || client.name;
    client.email = email || client.email;
    client.phone = phone || client.phone;
    client.address = address || client.address;
    client.company = company || client.company;
    client.loyaltyPoints = loyaltyPoints || client.loyaltyPoints;
    client.status = status || client.status;
    client.notes = notes || client.notes;

    const updatedClient = await client.save();
            await logActivity({
          actionType: "UPDATE",
          entity: "Client",
          entityId: client._id,
          description: `Updated Client ${client.name}`,
          dataSnapshot: client.toObject(),
          user: req.user.id,
        });
    res.json(updatedClient);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete client
// @route   DELETE /api/clients/:id
// @access  Private
const deleteClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    await client.deleteOne();
            await logActivity({
          actionType: "DELETE",
          entity: "Client",
          entityId: client._id,
          description: `Deleted Client ${client.name}`,
          dataSnapshot: client.toObject(),
          user: req.user.id,
        });
    res.json({ message: 'Client removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get client statistics
// @route   GET /api/clients/stats
// @access  Private
const getClientStats = async (req, res) => {
  try {
    const totalClients = await Client.countDocuments();
    const activeClients = await Client.countDocuments({ status: 'active' });
    const topClients = await Client.find()
      .sort({ totalSpent: -1 })
      .limit(3)
      .select('name totalSpent loyaltyTier');

    res.json({
      totalClients,
      activeClients,
      topClients
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
    getClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
    getClientStats
}