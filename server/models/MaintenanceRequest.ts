import mongoose, { Schema, Document } from 'mongoose';

export interface IMaintenanceRequest extends Document {
  requestId: string;
  room: mongoose.Types.ObjectId;
  reporter?: mongoose.Types.ObjectId;
  issueType: 'PLUMBING' | 'ELECTRICAL' | 'HVAC' | 'FURNITURE' | 'ELECTRONICS' | 'STRUCTURAL' | 'OTHER';
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  image?: string;
  assignedStaff?: mongoose.Types.ObjectId;
  createdDate: Date;
  resolutionDate?: Date;
  status: 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CANCELLED';
  notes?: string;
}

const MaintenanceRequestSchema = new Schema<IMaintenanceRequest>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    reporter: { type: Schema.Types.ObjectId, ref: 'User' },
    issueType: {
      type: String,
      enum: ['PLUMBING', 'ELECTRICAL', 'HVAC', 'FURNITURE', 'ELECTRONICS', 'STRUCTURAL', 'OTHER'],
      default: 'OTHER',
    },
    description: { type: String, required: true },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    image: { type: String, default: '' },
    assignedStaff: { type: Schema.Types.ObjectId, ref: 'User' },
    createdDate: { type: Date, default: Date.now },
    resolutionDate: { type: Date },
    status: {
      type: String,
      enum: ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED'],
      default: 'PENDING',
      index: true,
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const MaintenanceRequest = mongoose.model<IMaintenanceRequest>('MaintenanceRequest', MaintenanceRequestSchema);
