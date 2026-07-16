const Role = require("../model/Role");
const { sendSocket } = require("../utils/socket");

exports.createRole = async (req, res) => {
  try{
  const role = await Role.create({
    roleName: req.body.roleName,
    permissions: [],
  });
   sendSocket("roleCreated",role);
   res.status(200).json(role);
}catch(err){
  res.status(500).json(err);
}
};

exports.getRoles = async (req, res) => {
  try{
  const roles = await Role.find();

   res.status(200).json(roles);
   }catch(err){
  res.status(500).json(err);
}
};

exports.updatePermissions = async (req, res) => {
  try{
  const { roleName, permissions } = req.body;

  const role = await Role.findOneAndUpdate(
    { roleName },
    { permissions },
    { new: true }
  );
   sendSocket("roleUpdated",role);
  res.status(200).json(role);
}catch(err){
  res.status(500).json(err);
}
};