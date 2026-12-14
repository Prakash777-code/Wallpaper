export class GetNotification {
  notificatio!: NotificationList[];
}

export interface NotificationList {
  id: number;
  imageUrl: string;
  userName: string;
  createdAt: string;
}
