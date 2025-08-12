import { writable, derived } from 'svelte/store';

export interface Notification {
	id: string;
	userId: string;
	type: 'ASSIGNMENT_DUE' | 'ASSIGNMENT_OVERDUE' | 'SUBMISSION_RECEIVED' | 'FEEDBACK_AVAILABLE' | 'COURSE_ANNOUNCEMENT';
	title: string;
	message: string;
	isRead: boolean;
	sentAt: string;
	assignmentId?: string;
	submissionId?: string;
}

export interface ToastNotification {
	id: string;
	type: 'success' | 'error' | 'warning' | 'info';
	title: string;
	message: string;
	duration?: number;
	dismissible?: boolean;
}

export const notificationsStore = writable<Notification[]>([]);

export const toastStore = writable<ToastNotification[]>([]);

export const unreadNotifications = derived(notificationsStore, ($notifications) =>
	$notifications.filter((notification) => !notification.isRead)
);

export const unreadCount = derived(unreadNotifications, ($unread) => $unread.length);

export const recentNotifications = derived(notificationsStore, ($notifications) => {
	const sortedNotifications = [...$notifications].sort(
		(a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
	);
	return sortedNotifications.slice(0, 10);
});

export const notificationsByType = derived(notificationsStore, ($notifications) => {
	return $notifications.reduce((acc, notification) => {
		if (!acc[notification.type]) {
			acc[notification.type] = [];
		}
		acc[notification.type].push(notification);
		return acc;
	}, {} as Record<string, Notification[]>);
});

export const notificationActions = {
	setNotifications: (notifications: Notification[]) => 
		notificationsStore.set(notifications),
	
	addNotification: (notification: Notification) => 
		notificationsStore.update(notifications => [notification, ...notifications]),
	
	markAsRead: (notificationId: string) =>
		notificationsStore.update(notifications =>
			notifications.map(notification =>
				notification.id === notificationId
					? { ...notification, isRead: true }
					: notification
			)
		),
	
	markAllAsRead: () =>
		notificationsStore.update(notifications =>
			notifications.map(notification => ({ ...notification, isRead: true }))
		),
	
	removeNotification: (notificationId: string) =>
		notificationsStore.update(notifications =>
			notifications.filter(notification => notification.id !== notificationId)
		),
	
	clearAllNotifications: () => 
		notificationsStore.set([]),

	addToast: (toast: Omit<ToastNotification, 'id'>) => {
		const id = crypto.randomUUID();
		const newToast: ToastNotification = {
			id,
			duration: 5000,
			dismissible: true,
			...toast
		};
		
		toastStore.update(toasts => [...toasts, newToast]);
		
		if (newToast.duration && newToast.duration > 0) {
			setTimeout(() => {
				notificationActions.removeToast(id);
			}, newToast.duration);
		}
		
		return id;
	},
	
	removeToast: (toastId: string) =>
		toastStore.update(toasts => toasts.filter(toast => toast.id !== toastId)),
	
	clearAllToasts: () => 
		toastStore.set([]),

	showSuccess: (title: string, message: string, duration?: number) =>
		notificationActions.addToast({ type: 'success', title, message, duration }),
	
	showError: (title: string, message: string, duration?: number) =>
		notificationActions.addToast({ type: 'error', title, message, duration }),
	
	showWarning: (title: string, message: string, duration?: number) =>
		notificationActions.addToast({ type: 'warning', title, message, duration }),
	
	showInfo: (title: string, message: string, duration?: number) =>
		notificationActions.addToast({ type: 'info', title, message, duration })
};