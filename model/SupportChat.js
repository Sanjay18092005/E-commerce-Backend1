const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  senderRole: {
    type: String,
    enum: ["Member", "Admin", "SuperAdmin"],
    required: true,
  },

  message: {
    type: String,
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const supportChatSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
    },
    title: {
    type: String,
    required: true,
    trim: true
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: ["OPEN", "CLAIMED", "CLOSED","CANCELLED"],
      default: "OPEN",
    },

    unreadForAdmin: {
      type: Number,
      default: 0,
    },

    unreadForUser: {
      type: Number,
      default: 0,
    },

    messages: [messageSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "SupportChat",
  supportChatSchema
);