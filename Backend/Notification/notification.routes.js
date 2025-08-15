const express = require("express");
const router = express.Router();
const { getUserNotifications } = require("./notification.service");
const { auth } = require("../middleware/auth"); // <-- Note the destructuring
const Res = require('../utils/response');

router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const notifications = await getUserNotifications(userId);
     res.json(Res.success('Notifications retrieved successfully', notifications));
  } catch (err) {
    res.status(500).json({ error: "Failed to get notifications" });
  }
});

module.exports = router;