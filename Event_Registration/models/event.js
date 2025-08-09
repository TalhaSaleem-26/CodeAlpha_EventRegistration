import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  location: String,
  date: {
    type: Date,
    required: true,
  },
  maxAttendees: {
    type: Number,
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // we'll add User model next
  },
}, { timestamps: true });

export default mongoose.model('Event', eventSchema);
