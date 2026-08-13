import mongoose, { Schema, Document } from 'mongoose';

export interface IHousekeepingTask extends Document {
  taskId: string;
  room: mongoose.Types.ObjectId;
  assignedStaff?: mongoose.Types.ObjectId;
  taskType: 'FULL_CLEAN' | 'TOUCH_UP' | 'LINEN_CHANGE' | 'INSPECTION' | 'DEEP_CLEAN';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdDate: Date;
  dueDate?: Date;
  status: 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  notes?: string;
}

const HousekeepingTaskSchema = new Schema<IHousekeepingTask>(
  {
    taskId: { type: String, required: true, unique: true, index: true },
    room: { type: Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    assignedStaff: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    taskType: {
      type: String,
      enum: ['FULL_CLEAN', 'TOUCH_UP', 'LINEN_CHANGE', 'INSPECTION', 'DEEP_CLEAN'],
      default: 'FULL_CLEAN',
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    createdDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    status: {
      type: String,
      enum: ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'],
      default: 'PENDING',
      index: true,
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const HousekeepingTask = mongoose.model<IHousekeepingTask>('HousekeepingTask', HousekeepingTaskSchema);
