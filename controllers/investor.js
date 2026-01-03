const Investor = require("../models/investor");
const mongoose = require("mongoose");
const getInvestorsWithInvestments = async (req, res) => {
  try {
    const investors = await Investor.aggregate([
      {
        $lookup: {
          from: "investments",           // MongoDB collection name
          localField: "_id",              // Investor.id
          foreignField: "investorId",    // Investment.investorId
          as: "investments",
        },
      },
      {
        $sort: { createdAt: 1 },
      },
    ]);

    res.status(200).json(investors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch investors" });
  }
};

// Helper to format ID like M00001
const generateCustomId = async () => {
  const lastInvestor = await Investor.findOne({ customId: { $exists: true } })
    .sort({ createdAt: -1 }) // newest investor first
    .select("customId");

  let newNumber = 1;
  if (lastInvestor && lastInvestor.customId) {
    const lastNumber = parseInt(lastInvestor.customId.replace("IN", ""));
    newNumber = lastNumber + 1;
  }

  return `IN${newNumber.toString().padStart(5, "0")}`;
};


//  Get a single investor by ID
const getInvestorById = async (req, res) => {
  try {
    const { id } = req.params;
    const investor = await Investor.findById(id);

    if (!investor) {
      return res.status(404).json({ message: "Investor not found" });
    }

    res.status(200).json(investor);
  } catch (error) {
    console.error("Error fetching investor:", error);
    res.status(500).json({ message: "Server error fetching investor" });
  }
};


const updateInvestor = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, address, description } = req.body;

  await Investor.findByIdAndUpdate(
    id,
    { name, email, phone, address, description },
    { runValidators: true }
  );

  // 🔥 re-fetch with lookup
  const investor = await Investor.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(id) } },
    {
      $lookup: {
        from: "investments",
        localField: "_id",
        foreignField: "investorId",
        as: "investments",
      },
    },
  ]);

  res.json({ investor: investor[0] });
};


/*********Delete Investor */
const deleteInvestor=async (req, res) => {
  try {
   
    const deleted = await Investor.findByIdAndDelete(req.params.id);
    if (!deleted) {
       
      return res.status(404).json({ message: "Investor not found" });
    }
    res.status(200).json({ message: "Investor deleted successfully" });
  } catch (error) {
   
    res.status(400).json({ message: "Invalid project ID", error });
  }
}

/*********Add New Investor */
const addInvestor = async(req,res)=>{
    try{
        const { name, email, phone,address,description}=req.body;
        if(!name){
            return res.status(400).json({message:"Investor is required"});
        }
        const customId =await generateCustomId();
        const newInvestor = await Investor.create({customId,name, email, phone,address,description});  

    res.json({ message: "✅ Investor added successfully", investor:newInvestor });
        }catch(err){
            console.error("Error adding Investor:",err);
            res.status(500).json({message:"Server Error",error:err.message});
        }
    
    }

module.exports={getInvestorById,updateInvestor,deleteInvestor,addInvestor,getInvestorsWithInvestments}