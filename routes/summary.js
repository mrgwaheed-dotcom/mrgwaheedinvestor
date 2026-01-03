const express = require("express");
const {getAllSummaries,getSummaryById,updateSummary,deleteSummary,addSummary} = require("../controllers/summary");
const verifyToken = require('../middleware/auth')
const authorizeRoles = require('../middleware/authorize')
const router = express.Router();


router.get("/",verifyToken, getAllSummaries);       
router.get("/:id",verifyToken, getSummaryById);   
router.post('/',verifyToken,authorizeRoles('SuperAdmin') , addSummary);    
router.put("/:id",verifyToken,authorizeRoles('SuperAdmin') , updateSummary);  
router.delete("/:id",verifyToken,authorizeRoles('SuperAdmin') ,deleteSummary)
module.exports = router;
