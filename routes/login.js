const express = require('express');
const router=express.Router();
const {login,logOut, check,register,getAllUser,deleteUser} = require("../controllers/login");
const verifyToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorize')

router.post("/login",login);
router.post("/logout",logOut);
router.get("/check",verifyToken,check);
// router.post("/register",verifyToken,authorizeRoles('Admin'),register);
router.post("/register",register);
router.get("/getUser",verifyToken,authorizeRoles("SuperAdmin"),getAllUser);
router.delete("/:id",verifyToken,authorizeRoles('SuperAdmin') ,deleteUser) //delete Client
module.exports= router;