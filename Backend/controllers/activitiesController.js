const express = require("express")
const DeletedActivity = require("../models/DeletedActivity") 
const Log = require("../models/Log")

const getAllActivities =async (req, res) => {
    const activitties = await Log.find({user: req.user.id}).sort("-timestamp")
    res.status(200).json(activitties)
}

const deleteActivity = async (req, res) => {
  const { id } = req.params;

  try {
    const activity = await Log.findById(id);
    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    // Archive it first
    await DeletedActivity.create({
      originalActivityId: activity._id,
      actionType: activity.actionType,
      entity: activity.entity,
      description: activity.description,
      performedBy: activity.performedBy,
      timestamp: activity.timestamp,
      dataSnapshot: activity.dataSnapshot,
      user: req.user.id
    });

    // Then delete the original
    await Log.findByIdAndDelete(id);

    res.status(200).json({ message: "Activity deleted and archived." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete activity." });
  }
};


module.exports = { getAllActivities, deleteActivity }

