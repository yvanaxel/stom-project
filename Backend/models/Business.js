const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  ownerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  businessName: { 
    type: String, 
    required: true 
  },
  stockType: { 
    type: String, 
    required: true 
  },
  address: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String 
  },
  hasBranches: { 
    type: Boolean, 
    default: false 
  },
  branches: [{
    name: String,
    location: String
  }],
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Business', businessSchema);