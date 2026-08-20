const jwt=require('jsonwebtoken');const User=require('../models/User');
async function auth(req,res,next){try{const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');if(!token)return res.status(401).json({message:'Authentication required'});const decoded=jwt.verify(token,process.env.JWT_SECRET);const user=await User.findById(decoded.id).select('-password');if(!user||!user.isActive)return res.status(401).json({message:'Invalid account'});req.user=user;next()}catch(e){return res.status(401).json({message:'Invalid or expired token'})}}
function admin(req,res,next){if(req.user?.role!=='admin')return res.status(403).json({message:'Admin access required'});next()}
async function optionalAuth(req,res,next){const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');if(!token)return next();try{const d=jwt.verify(token,process.env.JWT_SECRET);req.user=await User.findById(d.id).select('-password')}catch{}next()}
module.exports={auth,admin,optionalAuth};
