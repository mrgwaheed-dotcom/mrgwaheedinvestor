const mongoose = require("mongoose");

const investmentSchema = mongoose.Schema({
    id:{
        type:String
    },
    customId:{
        type:String
    },
    principal:{
        type:Number
    },
    investmentDate:{
        type:Date
    },
    maturityDate:{
        type:Date
    },
    reinvestReturnsEachFY:{
        type:[Boolean],
        default: []
    },
    status:{
        type:String
    },
    investorId: { 
        type: mongoose.Schema.ObjectId, 
        ref: "Investor" }
},{timestamps:true})

module.exports = mongoose.model("Investment" ,investmentSchema);