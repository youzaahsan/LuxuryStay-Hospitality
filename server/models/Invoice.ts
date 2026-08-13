import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoice extends Document {
  invoiceNumber: string;
  reservation: mongoose.Types.ObjectId;
  guest: mongoose.Types.ObjectId;
  roomNumber: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfNights: number;
  roomCharges: number;
  serviceCharges: number;
  subtotal: number;
  taxes: number;
  discount: number;
  totalAmount: number;
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED';
  paymentMethod?: string;
  invoiceDate: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation', required: true, index: true },
    guest: { type: Schema.Types.ObjectId, ref: 'Guest', required: true, index: true },
    roomNumber: { type: String, required: true },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    numberOfNights: { type: Number, required: true },
    roomCharges: { type: Number, required: true },
    serviceCharges: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    taxes: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'REFUNDED'],
      default: 'PENDING',
      index: true,
    },
    paymentMethod: { type: String, default: 'Credit Card' },
    invoiceDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);
