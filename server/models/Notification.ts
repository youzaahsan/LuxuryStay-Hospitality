import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  recipientRole?: 'ADMIN' | 'MANAGER' | 'RECEPTIONIST' | 'HOUSEKEEPING' | 'GUEST' | 'ALL';
  recipientUser?: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'RESERVATION' | 'MAINTENANCE' | 'HOUSEKEEPING' | 'FEEDBACK';
  isRead: boolean;
  link?: string;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientRole: {
      type: String,
      enum: ['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING', 'GUEST', 'ALL'],
      default: 'ALL',
      index: true,
    },
    recipientUser: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['INFO', 'WARNING', 'SUCCESS', 'RESERVATION', 'MAINTENANCE', 'HOUSEKEEPING', 'FEEDBACK'],
      default: 'INFO',
    },
    isRead: { type: Boolean, default: false, index: true },
    link: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
