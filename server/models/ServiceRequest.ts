import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceRequest extends Document {
  requestId: string;
  guest: mongoose.Types.ObjectId;
  reservation?: mongoose.Types.ObjectId;
  roomNumber: string;
  service: mongoose.Types.ObjectId;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  requestDate: Date;
  notes?: string;
  status: 'REQUESTED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  assignedTo?: mongoose.Types.ObjectId;
}

const ServiceRequestSchema = new Schema<IServiceRequest>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation', index: true },
    roomNumber: { type: String, required: true },
    service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    quantity: { type: Number, required: true, default: 1 },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    requestDate: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['REQUESTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
      default: 'REQUESTED',
      index: true,
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const ServiceRequest = mongoose.model<IServiceRequest>('ServiceRequest', ServiceRequestSchema);
