const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");

const router=require("./routers/router")
const authRouter = require("./routers/authRouter");
const cookieParser = require("cookie-parser");
const cartRoutes = require("./routers/cartRoutes");
const userRouter = require("./routers/userRouter");
const roleRoutes = require("./routers/roleRoutes");
const chatRouter=require("./routers/chatRouter");
const http = require("http");
const { initSocket } = require("./utils/socket");


// const { Server } = require("socket.io");

const app=express();
const server = http.createServer(app);
initSocket(server);
// const io = new Server(server,{
//     cors:{
//         origin:"http://localhost:5173",
//         credentials:true
//     }
// });

// io.on("connection",(socket)=>{

//     console.log("Client Connected :",socket.id);

//     socket.on("disconnect",()=>{
//         console.log("Disconnected :",socket.id);
//     });

// });


app.use(cors({ origin: "http://localhost:5173",
    credentials: true,
  }));
app.use(express.json());
app.use(cookieParser());
app.use("/E-Com",router);
app.use("/api/cart", cartRoutes);
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/roles", roleRoutes);
app.use("/api/support", chatRouter);

require("dotenv").config();
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("MongoDB Connected");
  }catch (error){
    console.log(error);
  }
};
// const sendSocket=(message,value)=>{
//   io.emit(message,value);
// }
const startServer=async()=>{

  await connectDB();

  server.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});

};
startServer();


// module.exports = { sendSocket}