import mongoose, { Schema, Document } from 'mongoose';

export interface IReservation extends Document {
  reservationId: string;
  guest: mongoose.Types.ObjectId;
  room?: mongoose.Types.ObjectId;
  roomType: mongoose.Types.ObjectId;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfGuests: number;
  numberOfNights: number;
  roomRate: number;
  additionalServicesTotal: number;
  subtotal: number;
  taxes: number;
  discount: number;
  totalAmount: number;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  reservationStatus: 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'NO_SHOW';
  specialRequests?: string;
  createdBy?: mongoose.Types.ObjectId;
}

const ReservationSchema = new Schema<IReservation>(
  {
    reservationId: { type: String, required: true, unique: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    room: { type: Schema.Types.ObjectId, ref: 'Room', index: true },
    roomType: { type: Schema.Types.ObjectId, ref: 'RoomType', required: true, index: true },
    checkInDate: { type: Date, required: true, index: true },
    checkOutDate: { type: Date, required: true, index: true },
    numberOfGuests: { type: Number, required: true, default: 1 },
    numberOfNights: { type: Number, required: true, default: 1 },
    roomRate: { type: Number, required: true },
    additionalServicesTotal: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    taxes: { type: Number, required: true, default: 0 },
    discount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
      index: true,
    },
    reservationStatus: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW'],
      default: 'PENDING',
      index: true,
    },
    specialRequests: { type: String, default: '' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Reservation = mongoose.model<IReservation>('Reservation', ReservationSchema);
