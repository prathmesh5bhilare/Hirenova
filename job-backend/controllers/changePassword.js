const bcrypt = require("bcryptjs");
const User = require("../models/user");
module.exports = async function changePassword(req,res,next) {
  try {
    const {current,next:password} = req.body;
    if(typeof current!=="string" || typeof password!=="string" || password!==password.trim() || password.length<6 || password.length>12)
      return res.status(422).json({message:"Choose a 6–12 character password without leading or trailing spaces."});
    const user = await User.findById(req.userId).select("password");
    if(!user || !(await bcrypt.compare(current,user.password))) return res.status(403).json({message:"The current password is incorrect."});
    if(current===password) return res.status(422).json({message:"Choose a different new password."});
    const result = await User.updateOne({_id:user._id,password:user.password},{$set:{password:await bcrypt.hash(password,12)}});
    if(!(result.modifiedCount ?? result.nModified)) return res.status(409).json({message:"Your password changed during this request. Try again."});
    res.json({message:"Password updated."});
  } catch(err){next(err);}
};
