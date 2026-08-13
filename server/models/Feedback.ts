import mongoose, { Schema, Document } from 'mongoose';

export interface IFeedback extends Document {
  feedbackId: string;
  guest: mongoose.Types.ObjectId;
  reservation?: mongoose.Types.ObjectId;
  overallRating: number;
  serviceRating: number;
  cleanlinessRating: number;
  roomRating: number;
  staffRating: number;
  comments: string;
  response?: string;
  status: 'PUBLISHED' | 'ARCHIVED' | 'PENDING';
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    feedbackId: { type: String, required: true, unique: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation' },
    overallRating: { type: Number, required: true, min: 1, max: 5 },
    serviceRating: { type: Number, default: 5, min: 1, max: 5 },
    cleanlinessRating: { type: Number, default: 5, min: 1, max: 5 },
    roomRating: { type: Number, default: 5, min: 1, max: 5 },
    staffRating: { type: Number, default: 5, min: 1, max: 5 },
    comments: { type: String, required: true },
    response: { type: String, default: '' },
    status: {
      type: String,
      enum: ['PUBLISHED', 'ARCHIVED', 'PENDING'],
      default: 'PUBLISHED',
      index: true,
    },
  },
  { timestamps: true }
);

export const Feedback = mongoose.model<IFeedback>('Feedback', FeedbackSchema);
