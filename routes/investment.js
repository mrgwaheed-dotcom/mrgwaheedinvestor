const express = require("express");
const {getAllInvestments,getInvestmentById,updateInvestment,deleteInvestment,addInvestment,updateReturns} = require("../controllers/investment");
const verifyToken = require('../middleware/auth')
const authorizeRoles = require('../middleware/authorize')
const router = express.Router();


router.get("/",verifyToken, getAllInvestments);       
router.get("/:id",verifyToken, getInvestmentById);   
router.post('/',verifyToken,authorizeRoles('SuperAdmin','Admin') , addInvestment); 

router.put("/returns/:id",verifyToken,authorizeRoles('SuperAdmin','Admin') , updateReturns);
router.patch("/:_id",verifyToken,authorizeRoles('SuperAdmin','Admin') , updateInvestment);    
router.delete("/:id",verifyToken,authorizeRoles('SuperAdmin','Admin') ,deleteInvestment) 

module.exports = router;
