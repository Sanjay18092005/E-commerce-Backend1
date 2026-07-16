const Role = require("../model/Role");

const checkPermission = (pageName) => {
  return async (req, res, next) => {
    try {
      const role = await Role.findOne({roleName: req.user.role});

      if (!role) {
        return res.status(403).json({message: "Role not found"});
      }

      if (!role.permissions.includes(pageName)) {
        return res.status(403).json({message: "Forbidden"});
      }

      next();
    } catch (err) {
      return res.status(500).json({message: err.message});
    }
  };
};

module.exports = checkPermission;