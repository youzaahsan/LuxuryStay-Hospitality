import mongoose, { Schema, Document } from 'mongoose';

export interface IGuest extends Document {
  user?: mongoose.Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  country?: string;
  idDetails?: string;
  dob?: Date;
  preferences?: string;
  profileImage?: string;
}

const GuestSchema = new Schema<IGuest>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    fullName: { type: String, required: true, index: true },
    email: { type: String, required: true, index: true },
    phone: { type: String, required: true },
    address: { type: String, default: '' },
    country: { type: String, default: 'United States' },
    idDetails: { type: String, default: '' },
    dob: { type: Date },
    preferences: { type: String, default: '' },
    profileImage: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Guest = mongoose.model<IGuest>('Guest', GuestSchema);
