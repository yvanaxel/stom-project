const express = require("express")
const router = express.Router()

const Log = require("../models/Log")

router.get("/recent", async (req, res) => {
    try{
        const logs = await Log.find().sort("-timestamp").limit(50)
        res.json(logs)
    } catch(error){
        console.log("Error while trying to fetch logs. ", error)
        res.status(500).json({ message: 'Error fetching logs' });
    }
})

module.exports = router