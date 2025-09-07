import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    username:{required:true,type:String,unique:true, index:true},
    email:{required:true,type:String,unique:true, index:true},
    name:{required:true,type:String},
    passwordHash:{required:true,type:String},
    role:{type:String,enum:['employee','admin'],default:'employee'},
    
}, { timestamps: true });

export default mongoose.model('User',UserSchema);
