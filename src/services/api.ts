import axios from 'axios';
import {
  User,
  Guest,
  RoomType,
  Room,
  Reservation,
  Invoice,
  Payment,
  HotelService,
  ServiceRequest,
  HousekeepingTask,
  MaintenanceRequest,
  Feedback,
  SystemNotification,
  SystemSetting,
  ActivityLog,
  AnalyticsSummary,
} from '../types';

const API = axios.create({
  baseURL: '/api',
});

// Interceptor to add Authorization Bearer header
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('luxury_stay_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const api = {
  // Auth
  login: (data: any) => API.post<{ token: string; user: User }>('/auth/login', data),
  register: (data: any) => API.post<{ token: string; user: User }>('/auth/register', data),
  getMe: () => API.get<User>('/auth/me'),

  // Users & Staff
  getUsers: (role?: string) => API.get<User[]>('/users', { params: { role } }),
  createUser: (data: any) => API.post<User>('/users', data),
  updateUser: (id: string, data: any) => API.put<User>(`/users/${id}`, data),
  deleteUser: (id: string) => API.delete(`/users/${id}`),

  getStaff: (params?: any) => API.get<User[]>('/staff', { params }),
  createStaff: (data: any) => API.post<User>('/staff', data),
  updateStaff: (id: string, data: any) => API.put<User>(`/staff/${id}`, data),

  // Guests
  getGuests: (params?: any) => API.get<Guest[]>('/guests', { params }),
  getGuestById: (id: string) => API.get<Guest>(`/guests/${id}`),
  createGuest: (data: any) => API.post<Guest>('/guests', data),
  updateGuest: (id: string, data: any) => API.put<Guest>(`/guests/${id}`, data),

  // Room Types & Rooms
  getRoomTypes: () => API.get<RoomType[]>('/room-types'),
  createRoomType: (data: any) => API.post<RoomType>('/room-types', data),
  updateRoomType: (id: string, data: any) => API.put<RoomType>(`/room-types/${id}`, data),

  getRooms: (params?: any) => API.get<Room[]>('/rooms', { params }),
  getRoomById: (id: string) => API.get<Room>(`/rooms/${id}`),
  createRoom: (data: any) => API.post<Room>('/rooms', data),
  updateRoom: (id: string, data: any) => API.put<Room>(`/rooms/${id}`, data),
  updateRoomStatus: (id: string, status: string, isClean?: boolean) =>
    API.patch<Room>(`/rooms/${id}/status`, { status, isClean }),

  // Reservations
  getReservations: (params?: any) => API.get<Reservation[]>('/reservations', { params }),
  getReservationById: (id: string) => API.get<Reservation>(`/reservations/${id}`),
  createReservation: (data: any) => API.post<Reservation>('/reservations', data),
  updateReservation: (id: string, data: any) => API.put<Reservation>(`/reservations/${id}`, data),
  cancelReservation: (id: string) => API.post<Reservation>(`/reservations/${id}/cancel`),
  assignRoomToReservation: (id: string, roomId: string) =>
    API.post<Reservation>(`/reservations/${id}/assign-room`, { roomId }),

  // Check-In & Check-Out
  processCheckIn: (reservationId: string, roomId?: string) =>
    API.post<{ message: string; reservation: Reservation; room: Room }>('/checkin', { reservationId, roomId }),
  processCheckOut: (data: { reservationId: string; paymentMethod?: string; notes?: string }) =>
    API.post<{ message: string; invoice: Invoice; payment: Payment }>('/checkout', data),

  // Invoices & Payments
  getInvoices: (params?: any) => API.get<Invoice[]>('/invoices', { params }),
  getInvoiceById: (id: string) => API.get<Invoice>(`/invoices/${id}`),
  getPayments: (invoiceId?: string) => API.get<Payment[]>('/payments', { params: { invoiceId } }),
  addPayment: (data: any) => API.post<Payment>('/payments', data),

  // Services & Service Requests
  getServices: (category?: string) => API.get<HotelService[]>('/services', { params: { category } }),
  createService: (data: any) => API.post<HotelService>('/services', data),
  updateService: (id: string, data: any) => API.put<HotelService>(`/services/${id}`, data),

  getServiceRequests: (params?: any) => API.get<ServiceRequest[]>('/service-requests', { params }),
  createServiceRequest: (data: any) => API.post<ServiceRequest>('/service-requests', data),
  updateServiceRequestStatus: (id: string, status: string, assignedStaffId?: string) =>
    API.patch<ServiceRequest>(`/service-requests/${id}/status`, { status, assignedStaffId }),

  // Housekeeping & Maintenance
  getHousekeepingTasks: (params?: any) => API.get<HousekeepingTask[]>('/housekeeping', { params }),
  createHousekeepingTask: (data: any) => API.post<HousekeepingTask>('/housekeeping', data),
  updateHousekeepingStatus: (id: string, status: string, notes?: string) =>
    API.patch<HousekeepingTask>(`/housekeeping/${id}/status`, { status, notes }),

  getMaintenanceRequests: (params?: any) => API.get<MaintenanceRequest[]>('/maintenance', { params }),
  createMaintenanceRequest: (data: any) => API.post<MaintenanceRequest>('/maintenance', data),
  updateMaintenanceStatus: (id: string, status: string, cost?: number, notes?: string) =>
    API.patch<MaintenanceRequest>(`/maintenance/${id}/status`, { status, cost, notes }),

  // Feedback
  getFeedback: (params?: any) => API.get<Feedback[]>('/feedback', { params }),
  createFeedback: (data: any) => API.post<Feedback>('/feedback', data),
  respondFeedback: (id: string, managerResponse: string) =>
    API.post<Feedback>(`/feedback/${id}/respond`, { managerResponse }),

  // Notifications
  getNotifications: () => API.get<SystemNotification[]>('/notifications'),
  markNotificationRead: (id: string) => API.patch(`/notifications/${id}/read`),

  // Reports & Analytics
  getReportSummary: (params?: any) => API.get<any>('/reports', { params }),
  getAnalytics: (range?: string) => API.get<AnalyticsSummary>('/analytics', { params: { range } }),

  // Settings & Activity Logs
  getSettings: () => API.get<SystemSetting>('/settings'),
  updateSettings: (data: any) => API.put<SystemSetting>('/settings', data),
  getActivityLogs: (params?: any) => API.get<ActivityLog[]>('/activity-logs', { params }),

  // Trigger Re-seed
  reseedDatabase: () => API.post('/seed'),
};
