const mongoose=require('mongoose');
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},phone:{type:String,required:true,unique:true,trim:true},email:{type:String,trim:true,lowercase:true,sparse:true,unique:true},password:{type:String,required:true},role:{type:String,enum:['customer','admin'],default:'customer'},isActive:{type:Boolean,default:true}},{timestamps:true});
module.exports=mongoose.models.User||mongoose.model('User',schema);
