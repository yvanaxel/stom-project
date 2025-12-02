const Business = require('../models/Business');
const User = require('../models/User');

// Register a new business
const registerBusiness = async (req, res) => {
  try {
    const { businessName, stockType, address, phone, hasBranches, branches } = req.body;
    const ownerId = req.user.id; // From auth middleware

    // Validate required fields
    if (!businessName || !stockType || !address) {
      return res.status(400).json({ 
        message: 'Business name, stock type, and address are required' 
      });
    }

    // Create new business
    const newBusiness = new Business({
      ownerId,
      businessName,
      stockType,
      address,
      phone: phone || '',
      hasBranches,
      branches: hasBranches ? branches : []
    });

    // Save business
    await newBusiness.save();

    // Add business reference to user
    await User.findByIdAndUpdate(
      ownerId,
      { $push: { businesses: newBusiness._id } },
      { new: true }
    );

    res.status(201).json({
      message: 'Business registered successfully',
      business: newBusiness
    });

  } catch (error) {
    console.error('Business registration error:', error);
    res.status(500).json({ 
      message: 'Error registering business',
      error: error.message 
    });
  }
};

// Get all businesses for a user
const getUserBusinesses = async (req, res) => {
  try {
    const businesses = await Business.find({ ownerId: req.user.id });
    res.status(200).json(businesses);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching businesses',
      error: error.message 
    });
  }
};

module.exports = {
  registerBusiness,
  getUserBusinesses
};