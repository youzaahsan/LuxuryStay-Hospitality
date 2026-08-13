import mongoose, { Schema, Document } from 'mongoose';

export interface IRoom extends Document {
  roomNumber: string;
  roomType: mongoose.Types.ObjectId;
  floor: number;
  capacity: number;
  pricePerNight: number;
  description: string;
  amenities: string[];
  images: string[];
  status: 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE' | 'VACANT';
  isActive: boolean;
}

const RoomSchema = new Schema<IRoom>(
  {
    roomNumber: { type: String, required: true, unique: true, index: true },
    roomType: { type: Schema.Types.ObjectId, ref: 'RoomType', required: true, index: true },
    floor: { type: Number, required: true },
    capacity: { type: Number, required: true },
    pricePerNight: { type: Number, required: true },
    description: { type: String, default: '' },
    amenities: [{ type: String }],
    images: [{ type: String }],
    status: {
      type: String,
      enum: ['AVAILABLE', 'RESERVED', 'OCCUPIED', 'CLEANING', 'MAINTENANCE', 'VACANT'],
      default: 'AVAILABLE',
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Room = mongoose.model<IRoom>('Room', RoomSchema);
