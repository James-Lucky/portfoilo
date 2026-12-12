import mongoose from "mongoose";
const schema = new mongoose.Schema({
  _id:String, data:{type:Buffer,required:true},
},{timestamps:true});
export default mongoose.models.Resume ?? mongoose.model("Resume",schema);
