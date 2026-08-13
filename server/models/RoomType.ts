import mongoose, { Schema, Document } from 'mongoose';

export interface IRoomType extends Document {
  code: string;
  name: string;
  description: string;
  basePrice: number;
  capacity: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
}

const RoomTypeSchema = new Schema<IRoomType>(
  {
    code: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    basePrice: { type: Number, required: true },
    capacity: { type: Number, required: true, default: 2 },
    amenities: [{ type: String }],
    images: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const RoomType = mongoose.model<IRoomType>('RoomType', RoomTypeSchema);
