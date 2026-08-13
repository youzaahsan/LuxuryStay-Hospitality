import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { RoomType } from './models/RoomType.js';
import { Room } from './models/Room.js';
import { Guest } from './models/Guest.js';
import { Service } from './models/Service.js';
import { ServiceRequest } from './models/ServiceRequest.js';
import { Reservation } from './models/Reservation.js';
import { Invoice } from './models/Invoice.js';
import { Payment } from './models/Payment.js';
import { HousekeepingTask } from './models/HousekeepingTask.js';
import { MaintenanceRequest } from './models/MaintenanceRequest.js';
import { Feedback } from './models/Feedback.js';
import { Notification } from './models/Notification.js';
import { SystemSetting } from './models/SystemSetting.js';
import { ActivityLog } from './models/ActivityLog.js';

export async function seedDatabase() {
  const userCount = await User.countDocuments();
  if (userCount > 0) {
    console.log('Database already contains records. Skipping automatic re-seeding.');
    return;
  }

  console.log('Seeding LuxuryStay Hospitality database with initial realistic records...');

  // 1. Password Hashes
  const adminPass = await bcrypt.hash('admin123', 10);
  const managerPass = await bcrypt.hash('manager123', 10);
  const recepPass = await bcrypt.hash('reception123', 10);
  const hkPass = await bcrypt.hash('clean123', 10);
  const guestPass = await bcrypt.hash('guest123', 10);

  // 2. Users
  const admin = await User.create({
    name: 'Eleanor Vance (General Manager)',
    email: 'admin@luxurystay.com',
    password: adminPass,
    phone: '+1 (800) 555-0199',
    role: 'ADMIN',
    status: 'ACTIVE',
    department: 'Executive Office',
    address: '100 Luxury Way, Beverly Hills, CA',
  });

  const manager = await User.create({
    name: 'Marcus Sterling',
    email: 'manager@luxurystay.com',
    password: managerPass,
    phone: '+1 (800) 555-0188',
    role: 'MANAGER',
    status: 'ACTIVE',
    department: 'Hotel Operations',
    address: '42 Palm Avenue, Los Angeles, CA',
  });

  const receptionist = await User.create({
    name: 'Sophia Reynolds',
    email: 'receptionist@luxurystay.com',
    password: recepPass,
    phone: '+1 (800) 555-0177',
    role: 'RECEPTIONIST',
    status: 'ACTIVE',
    department: 'Front Desk',
    address: '18 Ocean Breeze Blvd, Santa Monica, CA',
  });

  const hkStaff = await User.create({
    name: 'Carlos Mendez',
    email: 'housekeeping@luxurystay.com',
    password: hkPass,
    phone: '+1 (800) 555-0166',
    role: 'HOUSEKEEPING',
    status: 'ACTIVE',
    department: 'Housekeeping',
    address: '74 Sunset Drive, Glendale, CA',
  });

  const guestUser1 = await User.create({
    name: 'Victoria Hawthorne',
    email: 'guest@luxurystay.com',
    password: guestPass,
    phone: '+1 (310) 555-8822',
    role: 'GUEST',
    status: 'ACTIVE',
    address: '500 Fifth Avenue, New York, NY',
  });

  const guestUser2 = await User.create({
    name: 'Alexander Wright',
    email: 'alexander@example.com',
    password: guestPass,
    phone: '+1 (415) 555-9933',
    role: 'GUEST',
    status: 'ACTIVE',
    address: '750 Market Street, San Francisco, CA',
  });

  // 3. Guest Profiles
  const guest1 = await Guest.create({
    user: guestUser1._id,
    fullName: 'Victoria Hawthorne',
    email: 'guest@luxurystay.com',
    phone: '+1 (310) 555-8822',
    address: '500 Fifth Avenue, New York, NY',
    country: 'United States',
    idDetails: 'Passport #US9876543',
    preferences: 'High floor, feather pillows, extra sparkling water',
  });

  const guest2 = await Guest.create({
    user: guestUser2._id,
    fullName: 'Alexander Wright',
    email: 'alexander@example.com',
    phone: '+1 (415) 555-9933',
    address: '750 Market Street, San Francisco, CA',
    country: 'United States',
    idDetails: 'DL #CA1234567',
    preferences: 'Quiet room near elevator, non-smoking',
  });

  const guest3 = await Guest.create({
    fullName: 'Lady Genevieve DuPont',
    email: 'genevieve@dupont.fr',
    phone: '+33 1 42 68 55 00',
    address: '12 Avenue Montaigne, Paris',
    country: 'France',
    idDetails: 'Passport #FR8877665',
    preferences: 'VIP welcome champagne, king size bed',
  });

  // 4. Room Types
  const standardKing = await RoomType.create({
    code: 'STD-KING',
    name: 'Standard Deluxe King',
    description: 'Elegantly appointed room featuring a plush plush King mattress, marble bath, high-speed Wi-Fi, and panoramic skyline view.',
    basePrice: 280,
    capacity: 2,
    amenities: ['King Bed', 'Marble Bathroom', 'City View', 'Smart TV', 'Nespresso Coffee Machine', 'High-Speed Wi-Fi', 'Mini Bar'],
    images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80'],
    isActive: true,
  });

  const deluxeSuite = await RoomType.create({
    code: 'DLX-SUITE',
    name: 'Grand Executive Suite',
    description: 'Spacious suite featuring a separate living parlor, private balcony with ocean view, double vanity bath, and dedicated butler service.',
    basePrice: 550,
    capacity: 3,
    amenities: ['Separate Living Area', 'Ocean View Balcony', 'Double Vanity Bath', 'Jacuzzi', 'Butler Service', 'Walk-in Closet'],
    images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'],
    isActive: true,
  });

  const presidentialSuite = await RoomType.create({
    code: 'PRES-SUITE',
    name: 'Presidential Penthouse Suite',
    description: 'The pinnacle of luxury. 2,500 sq ft penthouse with private infinity plunge pool, dining room for 8, private elevator access, and 24/7 concierge.',
    basePrice: 1500,
    capacity: 4,
    amenities: ['Private Infinity Pool', 'Private Elevator', 'Dining Room for 8', 'Grand Piano', '24/7 Concierge', 'Chef Kitchen', 'Sauna'],
    images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80'],
    isActive: true,
  });

  const villa = await RoomType.create({
    code: 'GARDEN-VILLA',
    name: 'Private Ocean Garden Villa',
    description: 'Secluded villa surrounded by tropical gardens, direct beach access, outdoor rain shower, and private sun deck.',
    basePrice: 950,
    capacity: 4,
    amenities: ['Direct Beach Access', 'Private Sun Deck', 'Outdoor Rain Shower', 'Kitchenette', 'Private Garden', 'Gazebo'],
    images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'],
    isActive: true,
  });

  // 5. Rooms
  const r101 = await Room.create({
    roomNumber: '101',
    roomType: standardKing._id,
    floor: 1,
    capacity: 2,
    pricePerNight: 280,
    description: 'Standard Deluxe King on 1st Floor near lush courtyard.',
    amenities: standardKing.amenities,
    images: standardKing.images,
    status: 'OCCUPIED',
  });

  const r102 = await Room.create({
    roomNumber: '102',
    roomType: standardKing._id,
    floor: 1,
    capacity: 2,
    pricePerNight: 280,
    description: 'Standard Deluxe King on 1st Floor.',
    amenities: standardKing.amenities,
    images: standardKing.images,
    status: 'AVAILABLE',
  });

  const r201 = await Room.create({
    roomNumber: '201',
    roomType: deluxeSuite._id,
    floor: 2,
    capacity: 3,
    pricePerNight: 550,
    description: 'Executive Suite on 2nd Floor overlooking coastal palms.',
    amenities: deluxeSuite.amenities,
    images: deluxeSuite.images,
    status: 'RESERVED',
  });

  const r202 = await Room.create({
    roomNumber: '202',
    roomType: deluxeSuite._id,
    floor: 2,
    capacity: 3,
    pricePerNight: 550,
    description: 'Executive Suite with terrace view.',
    amenities: deluxeSuite.amenities,
    images: deluxeSuite.images,
    status: 'CLEANING',
  });

  const r301 = await Room.create({
    roomNumber: '301',
    roomType: deluxeSuite._id,
    floor: 3,
    capacity: 3,
    pricePerNight: 580,
    description: 'High floor Executive Suite with panoramic sunset balcony.',
    amenities: deluxeSuite.amenities,
    images: deluxeSuite.images,
    status: 'MAINTENANCE',
  });

  const r501 = await Room.create({
    roomNumber: '501',
    roomType: presidentialSuite._id,
    floor: 5,
    capacity: 4,
    pricePerNight: 1500,
    description: 'Penthouse Presidential Suite with skyline plunge pool.',
    amenities: presidentialSuite.amenities,
    images: presidentialSuite.images,
    status: 'AVAILABLE',
  });

  const r601 = await Room.create({
    roomNumber: 'VILLA-1',
    roomType: villa._id,
    floor: 1,
    capacity: 4,
    pricePerNight: 950,
    description: 'Oceanfront Beach Villa with direct sand path.',
    amenities: villa.amenities,
    images: villa.images,
    status: 'AVAILABLE',
  });

  // 6. Services
  const s1 = await Service.create({
    code: 'SRV-BFST',
    name: 'Artisanal Breakfast Buffet & Champagne',
    category: 'DINING',
    description: 'Gourmet organic breakfast spread served in suite or terrace with fresh pastry and mimosa.',
    price: 45,
    isActive: true,
  });

  const s2 = await Service.create({
    code: 'SRV-SPA',
    name: 'Signature Deep Tissue Swedish Massage (90 Min)',
    category: 'SPA',
    description: 'Relaxing full-body essential oils treatment at the Lotus Wellness Spa.',
    price: 180,
    isActive: true,
  });

  const s3 = await Service.create({
    code: 'SRV-SHUTTLE',
    name: 'Luxury Airport VIP Mercedes Transfer',
    category: 'TRANSPORTATION',
    description: 'Chauffeur airport transfer in Mercedes S-Class with complimentary Wi-Fi and sparkling water.',
    price: 120,
    isActive: true,
  });

  const s4 = await Service.create({
    code: 'SRV-LAUNDRY',
    name: 'Same-Day Express Dry Cleaning & Pressing',
    category: 'LAUNDRY',
    description: 'Professional garment dry cleaning and pressing delivered within 4 hours.',
    price: 35,
    isActive: true,
  });

  // 7. Reservations
  const res1 = await Reservation.create({
    reservationId: 'RES-882101',
    guest: guest1._id,
    room: r101._id,
    roomType: standardKing._id,
    checkInDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    checkOutDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    numberOfGuests: 2,
    numberOfNights: 4,
    roomRate: 280,
    additionalServicesTotal: 90,
    subtotal: 1120,
    taxes: 134.4,
    discount: 0,
    totalAmount: 1344.4,
    paymentStatus: 'PAID',
    reservationStatus: 'CHECKED_IN',
    specialRequests: 'High floor, late checkout if possible.',
    createdBy: receptionist._id,
  });

  const res2 = await Reservation.create({
    reservationId: 'RES-993202',
    guest: guest2._id,
    room: r201._id,
    roomType: deluxeSuite._id,
    checkInDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    checkOutDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    numberOfGuests: 2,
    numberOfNights: 4,
    roomRate: 550,
    additionalServicesTotal: 0,
    subtotal: 2200,
    taxes: 264,
    discount: 100,
    totalAmount: 2364,
    paymentStatus: 'PENDING',
    reservationStatus: 'CONFIRMED',
    specialRequests: 'Honeymoon arrangement, rose petals in bath.',
    createdBy: receptionist._id,
  });

  const res3 = await Reservation.create({
    reservationId: 'RES-771100',
    guest: guest3._id,
    room: r501._id,
    roomType: presidentialSuite._id,
    checkInDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    checkOutDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    numberOfGuests: 3,
    numberOfNights: 5,
    roomRate: 1500,
    additionalServicesTotal: 300,
    subtotal: 7500,
    taxes: 936,
    discount: 500,
    totalAmount: 8236,
    paymentStatus: 'PAID',
    reservationStatus: 'CHECKED_OUT',
    specialRequests: 'Private chef dinner on day 3.',
    createdBy: admin._id,
  });

  // 8. Service Request
  await ServiceRequest.create({
    requestId: 'SRV-00101',
    guest: guest1._id,
    reservation: res1._id,
    roomNumber: '101',
    service: s1._id,
    quantity: 2,
    unitPrice: 45,
    totalPrice: 90,
    notes: 'Please serve at 8:30 AM tomorrow.',
    status: 'CONFIRMED',
  });

  // 9. Invoice & Payment for res3
  const inv1 = await Invoice.create({
    invoiceNumber: 'INV-2026-0001',
    reservation: res3._id,
    guest: guest3._id,
    roomNumber: '501',
    checkInDate: res3.checkInDate,
    checkOutDate: res3.checkOutDate,
    numberOfNights: 5,
    roomCharges: 7500,
    serviceCharges: 300,
    subtotal: 7800,
    taxes: 936,
    discount: 500,
    totalAmount: 8236,
    paymentStatus: 'PAID',
    paymentMethod: 'Credit Card',
    invoiceDate: res3.checkOutDate,
  });

  await Payment.create({
    paymentId: 'PAY-883391',
    reservation: res3._id,
    guest: guest3._id,
    invoice: inv1._id,
    amount: 8236,
    paymentMethod: 'CARD',
    paymentDate: res3.checkOutDate,
    paymentStatus: 'PAID',
    transactionRef: 'AMEX-492049182',
  });

  // 10. Housekeeping Task
  await HousekeepingTask.create({
    taskId: 'HK-10022',
    room: r202._id,
    assignedStaff: hkStaff._id,
    taskType: 'FULL_CLEAN',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    notes: 'Prepare room for VIP arrival at 2:00 PM.',
  });

  // 11. Maintenance Request
  await MaintenanceRequest.create({
    requestId: 'MNT-4001',
    room: r301._id,
    reporter: receptionist._id,
    issueType: 'HVAC',
    description: 'Air conditioning thermostat sensor uncalibrated.',
    priority: 'HIGH',
    assignedStaff: admin._id,
    status: 'IN_PROGRESS',
    notes: 'Parts ordered, technician dispatched.',
  });

  // 12. Feedback
  await Feedback.create({
    feedbackId: 'FBK-9001',
    guest: guest3._id,
    reservation: res3._id,
    overallRating: 5,
    serviceRating: 5,
    cleanlinessRating: 5,
    roomRating: 5,
    staffRating: 5,
    comments: 'Unforgettable stay in the Penthouse! The staff went above and beyond for our anniversary.',
    response: 'Thank you Lady DuPont. It was our utmost pleasure hosting you at LuxuryStay.',
    status: 'PUBLISHED',
  });

  // 13. System Settings
  const settings = [
    { key: 'hotelName', value: 'LuxuryStay Resort & Hotel', group: 'general' },
    { key: 'hotelPhone', value: '+1 (800) 555-LUXURY', group: 'general' },
    { key: 'hotelEmail', value: 'concierge@luxurystay.com', group: 'general' },
    { key: 'hotelAddress', value: '777 Ocean Grand Boulevard, Malibu, CA 90265', group: 'general' },
    { key: 'currency', value: '$', group: 'financial' },
    { key: 'taxPercentage', value: 12, group: 'financial' },
    { key: 'checkInTime', value: '15:00', group: 'policies' },
    { key: 'checkOutTime', value: '11:00', group: 'policies' },
    { key: 'cancellationPolicy', value: 'Free cancellation up to 48 hours prior to check-in.', group: 'policies' },
  ];

  for (const s of settings) {
    await SystemSetting.create(s);
  }

  // 14. Notifications
  await Notification.create({
    recipientRole: 'ALL',
    title: 'Welcome to LuxuryStay Management System',
    message: 'System fully initialized with seed database.',
    type: 'INFO',
  });

  // 15. Activity Log
  await ActivityLog.create({
    user: admin._id,
    userName: admin.name,
    userRole: admin.role,
    action: 'SEED_DATABASE',
    module: 'SYSTEM',
    details: 'Initial seed data populated successfully.',
  });

  console.log('Database seeding completed successfully!');
}
