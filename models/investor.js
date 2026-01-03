const mongoose = require("mongoose");

const investorSchema = mongoose.Schema({
    customId: {
        type: String,
    },
    name:{
        type:String,
    },
    description:{
        type:String,
    },
   
    email:{
        type:String,
    },
    phone:{
        type:String,
    },
    address:{
        type:String,
    },
  
},{timestamps:true})

module.exports = mongoose.model("Investor",investorSchema);