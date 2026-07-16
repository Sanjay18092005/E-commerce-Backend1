const express = require("express");
const { sendMessage, getMyChat, getAllChats, getSingleChat, replyToChat, sendTicketMessage, cancelTicket,claimTicket,markRead,getSingleTicket} = require("../controllers/chatController");
// const { isAdmin } = require("../middlewares/auth");
const auth = require("../middleWare/auth");
const isAdmin = require("../middleware/isAdmin");
const router = express.Router();

router.post("/send", auth, sendMessage);
router.get("/my-chat", auth, getMyChat);
router.get("/all", auth,isAdmin, getAllChats);
router.get("/:chatId", auth,isAdmin, getSingleChat);
router.post("/reply/:chatId", auth,isAdmin, replyToChat);
router.post("/claim/:chatId",auth,isAdmin,claimTicket);
router.post( "/message/:chatId", auth, sendTicketMessage);
router.post("/read/:chatId",auth,markRead);
router.get("/ticket/:chatId",auth,getSingleTicket);
router.post("/cancel/:chatId",auth,cancelTicket);
module.exports = router;