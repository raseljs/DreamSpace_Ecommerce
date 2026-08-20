const mongoose=require('mongoose');
const schema=new mongoose.Schema({title:{type:String,required:true},subtitle:String,image:String,link:{type:String,default:'/shop'},position:{type:String,default:'home'},active:{type:Boolean,default:true},sortOrder:{type:Number,default:0}},{timestamps:true});
module.exports=mongoose.models.Banner||mongoose.model('Banner',schema);
