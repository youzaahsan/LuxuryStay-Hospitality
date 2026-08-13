export type Role = 'ADMIN' | 'MANAGER' | 'RECEPTIONIST' | 'HOUSEKEEPING' | 'GUEST';

export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  department?: string;
  isActive: boolean;
  guestId?: Guest;
  createdAt?: string;
  updatedAt?: string;
}

export interface Guest {
  _id: string;
  id?: string;
  fullName: string;
  email: string;
  phone: string;
  idType: 'PASSPORT' | 'DRIVERS_LICENSE' | 'NATIONAL_ID' | 'OTHER';
  idNumber: string;
  address?: string;
  nationality?: string;
  vipStatus: boolean;
  notes?: string;
  createdAt?: string;
}

export interface RoomType {
  _id: string;
  id?: string;
  name: string;
  code: string;
  description: string;
  basePrice: number;
  maxCapacity: number;
  bedConfig: string;
  sizeSqFt: number;
  amenities: string[];
  images: string[];
  isActive: boolean;
}

export type RoomStatus = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE';

export interface Room {
  _id: string;
  id?: string;
  roomNumber: string;
  roomType: RoomType;
  floor: number;
  status: RoomStatus;
  isClean: boolean;
  notes?: string;
  isActive: boolean;
}

export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';

export interface Reservation {
  _id: string;
  id?: string;
  reservationCode: string;
  guest: Guest;
  roomType: RoomType;
  room?: Room;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  status: ReservationStatus;
  totalAmount: number;
  specialRequests?: string;
  createdById?: string;
  createdAt?: string;
}

export type InvoiceStatus = 'UNPAID' | 'PAID' | 'PARTIALLY_PAID' | 'CANCELLED';

export interface InvoiceItem {
  description: string;
  amount: number;
  category: 'ROOM_STAY' | 'SERVICE' | 'MINIBAR' | 'TAX' | 'DISCOUNT' | 'OTHER';
}

export interface Invoice {
  _id: string;
  id?: string;
  invoiceNumber: string;
  reservation: Reservation;
  guest: Guest;
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  paymentStatus: InvoiceStatus;
  invoiceDate: string;
  dueDate: string;
}

export interface Payment {
  _id: string;
  id?: string;
  invoice: string;
  amount: number;
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'CASH' | 'BANK_TRANSFER' | 'OTHER';
  transactionReference?: string;
  paidAt: string;
  notes?: string;
}

export interface HotelService {
  _id: string;
  id?: string;
  name: string;
  category: 'ROOM_SERVICE' | 'SPA' | 'LAUNDRY' | 'TRANSPORT' | 'DINING' | 'OTHER';
  description: string;
  price: number;
  isAvailable: boolean;
}

export type ServiceRequestStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface ServiceRequest {
  _id: string;
  id?: string;
  requestNumber: string;
  reservation: Reservation;
  room: Room;
  service: HotelService;
  quantity: number;
  totalPrice: number;
  status: ServiceRequestStatus;
  notes?: string;
  assignedStaff?: User;
  createdAt?: string;
}

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface HousekeepingTask {
  _id: string;
  id?: string;
  room: Room;
  assignedStaff?: User;
  taskType: 'ROUTINE_CLEAN' | 'DEEP_CLEAN' | 'TURNDOWN' | 'INSPECTION';
  priority: TaskPriority;
  status: TaskStatus;
  scheduledDate: string;
  completedAt?: string;
  notes?: string;
}

export type MaintenanceStatus = 'REPORTED' | 'IN_PROGRESS' | 'RESOLVED' | 'CANCELLED';

export interface MaintenanceRequest {
  _id: string;
  id?: string;
  room: Room;
  reportedBy?: User;
  assignedStaff?: User;
  issueDescription: string;
  priority: TaskPriority;
  status: MaintenanceStatus;
  reportedAt: string;
  resolvedAt?: string;
  cost?: number;
  notes?: string;
}

export interface Feedback {
  _id: string;
  id?: string;
  guest: Guest;
  reservation?: Reservation;
  overallRating: number;
  cleanlinessRating: number;
  serviceRating: number;
  amenitiesRating: number;
  comments: string;
  status: 'PENDING' | 'PUBLISHED' | 'ARCHIVED';
  managerResponse?: string;
  createdAt?: string;
}

export interface SystemNotification {
  _id: string;
  id?: string;
  recipientRole?: Role;
  recipientUser?: string;
  title: string;
  message: string;
  type: 'RESERVATION' | 'CHECKIN' | 'CHECKOUT' | 'HOUSEKEEPING' | 'MAINTENANCE' | 'SYSTEM';
  isRead: boolean;
  createdAt?: string;
}

export interface SystemSetting {
  _id: string;
  id?: string;
  hotelName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  taxRatePercent: number;
  checkInTime: string;
  checkOutTime: string;
  currencySymbol: string;
}

export interface ActivityLog {
  _id: string;
  id?: string;
  user?: User;
  action: string;
  module: string;
  details?: string;
  ipAddress?: string;
  createdAt?: string;
}

export interface AnalyticsSummary {
  trendData: { date: string; label: string; revenue: number; bookings: number }[];
  roomStatusData: { name: string; count: number }[];
  serviceRevenueData: { category: string; revenue: number }[];
  ratingData: { rating: string; count: number }[];
}
