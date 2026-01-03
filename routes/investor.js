const express = require("express");
const {getAllInvestors,getInvestorById,updateInvestor,deleteInvestor,addInvestor,getInvestorsWithInvestments} = require("../controllers/investor");
const verifyToken = require('../middleware/auth')
const authorizeRoles = require('../middleware/authorize')
const router = express.Router();


//router.get("/",verifyToken, getAllInvestors);       // GET all clients
router.get("/:id",verifyToken, getInvestorById);    // GET single client
router.post('/',verifyToken,authorizeRoles('SuperAdmin','Admin') , addInvestor);    //add Client from webapp
router.patch("/:id",verifyToken,authorizeRoles('SuperAdmin','Admin') , updateInvestor);     // UPDATE client
router.delete("/:id",verifyToken,authorizeRoles('SuperAdmin','Admin') ,deleteInvestor) //delete Client
router.get("/", getInvestorsWithInvestments);
module.exports = router;
