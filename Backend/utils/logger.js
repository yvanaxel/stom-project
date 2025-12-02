const Log = require('../models/Log');
const WorkDay = require("../models/WorkDay")

const logAction = async ({ actionType, entity, entityId, performedBy, description, dataSnapshot, user }) => {
    try {
        const activeWorkDay = await WorkDay.findOne({userId: user, isActive: true})
        const log = new Log({
            actionType,
            entity,
            entityId,
            performedBy,
            description,
            dataSnapshot,
            user
        });
        const savedLog = await log.save()

        if(activeWorkDay){
            activeWorkDay.activities.push(savedLog._id)
            await activeWorkDay.save()
        }
    } catch (error) {
        console.error("Failed to log action:", error);
    }
};

module.exports = logAction;
