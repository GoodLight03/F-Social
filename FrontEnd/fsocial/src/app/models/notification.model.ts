export interface Notificationsse {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}
