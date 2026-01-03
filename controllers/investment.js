const Investment = require("../models/investment");
const { getFinancialYearsBetween } = require("../utils/financialYear");

// Helper to format ID like M00001
const generateCustomId = async () => {
  const lastInvestment = await Investment.findOne({ customId: { $exists: true } })
    .sort({ createdAt: -1 }) // newest investment first
    .select("customId");

  let newNumber = 1;
  if (lastInvestment && lastInvestment.customId) {
    const lastNumber = parseInt(lastInvestment.customId.replace("IS", ""));
    newNumber = lastNumber + 1;
  }

  return `IS${newNumber.toString().padStart(5, "0")}`;
};


//  Get all investments
const getAllInvestments = async (req, res) => {
  try {
    const investments = await Investment.find();
    res.status(200).json(investments);
  } catch (error) {
    console.error("Error fetching investments:", error);
    res.status(500).json({ message: "Server error fetching investments" });
  }
};

//  Get a single investment by ID
const getInvestmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const investment = await Investment.findById(id);

    if (!investment) {
      return res.status(404).json({ message: "Investment not found" });
    }

    res.status(200).json(investment);
  } catch (error) {
    console.error("Error fetching investment:", error);
    res.status(500).json({ message: "Server error fetching investment" });
  }
};

const updateInvestment = async (req,res) =>{
  const { _id } = req.params;
    const { id,principal,investmentDate,maturityDate,investorId,status } = req.body;
  
   const updatedInvestment= await Investment.findByIdAndUpdate(
      _id,
      { id,principal,investmentDate,maturityDate,investorId,status },
      { runValidators: true }
    );
  res.json({ message: "✅ Investment added successfully", investment:updatedInvestment});
}

const updateReturns = async (req, res) => {
  try {
    const { id } = req.params;
    const { fyIndex, value } = req.body;

    const investment = await Investment.findById(id);
    if (!investment) {
      return res.status(404).json({ message: "Investment not found" });
    }

    investment.reinvestReturnsEachFY[fyIndex] = value;
    await investment.save();

    res.json({ investment });

  } catch (error) {
    res.status(500).json({ message: "Failed to update FY reinvest option" });
  }
};

/*********Delete Investment */
const deleteInvestment=async (req, res) => {
  try {
   
    const deleted = await Investment.findByIdAndDelete(req.params.id);
    if (!deleted) {
       
      return res.status(404).json({ message: "Investment not found" });
    }
    res.status(200).json({ message: "Investment deleted successfully" });
  } catch (error) {
   
    res.status(400).json({ message: "Invalid project ID", error });
  }
}


/*********Add New Investment */
const addInvestment = async(req,res)=>{
    try{
        const { id,principal,investmentDate,maturityDate,status,investorId,oldId}=req.body;

        if(!investorId){
            return res.status(400).json({message:"Investor is required"});
        }
        if(oldId){
              const status ="closed"
               await Investment.findByIdAndUpdate(oldId,{status});
            }
        if(!principal){
          return res.json({ message: "Investment closed successfully" });
        }

                const customId =await generateCustomId();
        // 🔥 AUTO-GENERATE FY ARRAY
              const financialYears = getFinancialYearsBetween(
                new Date(investmentDate),
                new Date(maturityDate)
              );
              const reinvestReturnsEachFY = financialYears.map(() => false);
                  const newInvestment = await Investment.create({customId,id,principal,investmentDate,maturityDate,reinvestReturnsEachFY,status,investorId});  

              res.json({ message: "✅ Investment added successfully", investment:newInvestment,financialYears });
            
        
        }catch(err){
            console.error("Error adding Investment:",err);
            res.status(500).json({message:"Server Error",error:err.message});
        }
    
    }

    
module.exports={getAllInvestments,getInvestmentById,updateInvestment,updateReturns,deleteInvestment,addInvestment}