import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    required: true,
    unique: true,
  },
  
  password: String,
  isAdmin: {
    type: Boolean,
    default: false,
  },
});

export default mongoose.model('User', userSchema);
