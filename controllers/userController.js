const User = require("../model/User");
const { sendSocket } = require("../utils/socket");
// const { sendSocket } = require("../server");

const getUsers = async (req, res) => {
    try {
        const users = await User.find({isDeleted:false}).select("-password");

        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ message: err.message});
    }
};

const updateUser = async (req, res) => {
    try {

        const { name, email } = req.body;

        const user = await User.findByIdAndUpdate(req.params.id,{ name, email },{new: true}).select("-password");

        
         sendSocket("userUpdated", user);

        res.status(200).json(user);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteUser = async (req, res) => {

    try {
         if (req.user.userId.toString() === req.params.id) {
    return res.status(400).json({ message: "You cannot delete your own account." });
     }
        const user=await User.findByIdAndUpdate(req.params.id,{isDeleted:true});


       
        sendSocket("userDeleted", req.params.id);

        res.status(200).json({
            message: "User deleted"
        });

    } catch (err) {
        res.status(500).json({ message: err.message});
    }

};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    console.log(req.user)
    const updateid=req.params.id;
    // console.log(updateid);
    if(updateid==req.user.userId){
        return res.status(400).json({message:"you can't change role of superAdmin"});
    }
    const user = await User.findByIdAndUpdate(req.params.id,{ role },{ new: true }).select("-password");

  
    sendSocket("userUpdated", user);

    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message});
  }
};

const activateUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id,{isActive: true},{new: true});
    
         sendSocket("userUpdated", user);

        res.status(200).json(user);

    } catch (err) {
          console.log(err.message);
        res.status(500).json({ message: err.message });

    }

};

const deactivateUser = async (req, res) => {

    try {
        // console.log(req.user)
        if (req.user.userId.toString() === req.params.id) {
    return res.status(400).json({
        message: "You cannot deactivate yourself."
    });
    }

        const user = await User.findByIdAndUpdate(req.params.id,{ isActive: false},{new: true});
         
          sendSocket("userDeactivated", user);

        res.status(200).json(user);

    }catch(err){
        console.log(err.message);
        res.status(500).json({ message: err.message});
    }

};

module.exports = {
    getUsers,
    updateUserRole,
    deleteUser,
    updateUser,
    activateUser,
    deactivateUser
};