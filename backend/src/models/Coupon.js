const mongoose=require('mongoose');
const schema=new mongoose.Schema({code:{type:String,required:true,unique:true,uppercase:true,trim:true},type:{type:String,enum:['fixed','percent'],default:'fixed'},value:{type:Number,required:true,min:0},minOrder:{type:Number,default:0},maxDiscount:{type:Number,default:0},startsAt:Date,expiresAt:Date,active:{type:Boolean,default:true},usageLimit:{type:Number,default:0},used:{type:Number,default:0}},{timestamps:true});
module.exports=mongoose.models.Coupon||mongoose.model('Coupon',schema);
