const isAdmin = (req, res, next) => {

    if (req.user.role !== "Admin"&&req.user.role !== "SuperAdmin") {

        return res.status(403).json({
            message: "Admin access only"
        });

    }

    next();

};
module.exports=isAdmin;