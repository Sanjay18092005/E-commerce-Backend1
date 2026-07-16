const SupportChat = require("../model/SupportChat");
const { sendToUser } = require("../utils/socket");
const sendMessage = async (req, res) => {
  try {
    const { message, title } = req.body;

     if (!message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message required",
      });
    }

    const userId = req.user.userId;

   const ticket = await SupportChat.create({
    ticketNumber: `TKT-${Date.now()}`,
    title,
    userId,
    unreadForAdmin:1,
    messages:[
        {
            senderId:userId,
            senderRole:req.user.role,
            message
        }
    ]

});
const populatedTicket = await SupportChat.findById(ticket._id)
    .populate("userId", "name email")
    .populate("claimedBy", "name");

sendToUser("support-admins", "ticketCreated", {
    ticket: populatedTicket,
});

res.json({
    success: true,
    ticket: populatedTicket,
});

   
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
const getMyChat = async (req, res) => {
  try {
    const userId = req.user.userId;

   const tickets = await SupportChat.find({userId:req.user.userId}).sort({updatedAt:-1});

res.json({
    success:true,
    tickets
});

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getAllChats = async (req, res) => {
  try {
    const adminId = req.user.userId;

    const chats = await SupportChat.find({
      $or: [
        { claimedBy: null },
        { claimedBy: adminId },
      ],
    })
      .populate("userId", "name email")
      .populate("claimedBy", "name")
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      chats,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getSingleChat = async (req, res) => {
  try {
    const chat = await SupportChat.findById(req.params.chatId)
      .populate("userId", "name email");

    if (!chat) {
      return res.status(404).json({success: false,message: "Chat not found",});
    }

    res.status(200).json({success: true,chat});
  } catch (error) {
    console.log(error);

    res.status(500).json({ success: false, message: error.message});
  }
};

const replyToChat = async (req, res) => {
  const {ticket}=req.body;
  try {
    const chat = await SupportChat.findById(
      req.params.chatId
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
      });
    }

    if (
      chat.claimedBy &&
      chat.claimedBy.toString() !==
        req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Ticket claimed by another admin",
      });
    }
    if(ticket.status==="CANCELLED"){
    return res.status(400).json({
        success:false,
        message:"Ticket cancelled"
    });
}

if(ticket.status==="CLOSED"){
    return res.status(400).json({
        success:false,
        message:"Ticket closed"
    });
}

    chat.messages.push({
      senderId: req.user.userId,
      senderRole: req.user.role,
      message: req.body.message,
    });

    chat.unreadForUser += 1;

    await chat.save();

   const newMessage =
  chat.messages[chat.messages.length - 1];

sendToUser(
  chat._id.toString(),
  "newMessage",
  {
    ticketId: chat._id.toString(),
    message: newMessage,
  }
);

  const newMessag =
  chat.messages[chat.messages.length - 1];

res.json({
  success: true,
  message: newMessag,
});
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


const claimTicket = async (req, res) => {
  try {
    const ticket = await SupportChat.findById(
      req.params.chatId
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    if (ticket.claimedBy) {
      return res.status(400).json({
        success: false,
        message: "Already claimed",
      });
    }

    ticket.claimedBy = req.user.userId;
    ticket.status = "CLAIMED";

    ticket.claimedBy = req.user.userId;
ticket.status = "CLAIMED";

await ticket.save();

const populatedTicket = await SupportChat.findById(ticket._id)
  .populate("userId", "name email")
  .populate("claimedBy", "name");

sendToUser("support-admins", "ticketClaimed", { ticket: populatedTicket,});
sendToUser(ticket._id.toString(), "ticketStatusChanged", {
    ticketId: ticket._id.toString(),
    status: ticket.status,
});

res.json({ success: true, ticket: populatedTicket});
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const sendTicketMessage = async (req, res) => {
  try {
    const ticket = await SupportChat.findById(
      req.params.chatId
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }
    if(ticket.status==="CANCELLED"){
    return res.status(400).json({
        success:false,
        message:"Ticket cancelled"
    });
}

if(ticket.status==="CLOSED"){
    return res.status(400).json({
        success:false,
        message:"Ticket closed"
    });
}

    ticket.messages.push({
      senderId: req.user.userId,
      senderRole: req.user.role,
      message: req.body.message,
    });

    ticket.unreadForAdmin += 1;

    await ticket.save();

    const newMessage =
      ticket.messages[ticket.messages.length - 1];

    sendToUser(
      ticket._id.toString(),
      "newMessage",
      {
        ticketId: ticket._id.toString(),
        message: newMessage,
      }
    );

    return res.json({
      success: true,
      message: newMessage,
    });
  } catch (error) {
    consol.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
  const markRead = async (req, res) => {
    try{
  const chat = await SupportChat.findById(
    req.params.chatId
  );

  if (!chat) {
    return res.status(404).json({
      success: false,
    });
  }

  if (req.user.role === "Member") {
    chat.unreadForUser = 0;
  } else {
    chat.unreadForAdmin = 0;
  }

  await chat.save();

  res.json({
    success: true,
  });}catch(err){
    console.log(err);
  }
};

const getSingleTicket = async(req,res)=>{
  try{
    const ticket=await SupportChat.findOne({
        _id:req.params.chatId,
        userId:req.user.userId
    });

    if(!ticket){
        return res.status(404).json({
            success:false
        });
    }

    res.json({success:true, ticket});
    
  }catch(err){
      console.log(err);
    }

}
const cancelTicket=async(req,res)=>{
  try{

    const ticket=await SupportChat.findOne({
        _id:req.params.chatId,
        userId:req.user.userId
    });

    if(!ticket){

        return res.status(404).json({
            success:false
        });

    }

    if(ticket.status!=="OPEN"&&ticket.status!=="CLAIMED"){

        return res.status(400).json({
            success:false,
            message:"Only open tickets can be cancelled"
        });

    }

    ticket.status="CANCELLED";
    await ticket.save();

sendToUser("support-admins", "ticketStatusChanged", { ticketId: ticket._id.toString(), status: ticket.status});    
    res.json({ success:true, ticket});}
    catch(err){
      console.log(err);
    }

}

module.exports = {
  sendMessage,
  getMyChat,
  getAllChats,
  getSingleChat,
  replyToChat,
  claimTicket,
  sendTicketMessage,
  markRead,
  getSingleTicket,
  cancelTicket
};