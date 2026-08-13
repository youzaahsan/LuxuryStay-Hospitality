import mongoose, { Schema, Document } from 'mongoose';

export interface IService extends Document {
  code: string;
  name: string;
  category: 'ROOM_SERVICE' | 'DINING' | 'LAUNDRY' | 'TRANSPORTATION' | 'SPA' | 'EXTRA_BED' | 'OTHER';
  description: string;
  price: number;
  isActive: boolean;
  image?: string;
}

const ServiceSchema = new Schema<IService>(
  {
    code: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['ROOM_SERVICE', 'DINING', 'LAUNDRY', 'TRANSPORTATION', 'SPA', 'EXTRA_BED', 'OTHER'],
      default: 'ROOM_SERVICE',
    },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Service = mongoose.model<IService>('Service', ServiceSchema);
