// Browser notification helper for critical ApisGuard security alerts.
import type { AlertType, HiveAlert } from '../types/telemetry';

const CRITICAL_ALERT_TYPES = new Set<AlertType>([
  'THEFT_TAMPER',
  'HIVE_FALL',
  'GEOFENCE_BREACH',
]);

export function canUseNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!canUseNotifications()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!canUseNotifications()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export function sendCriticalAlertNotification(alert: HiveAlert, hiveName: string): void {
  if (!canUseNotifications()) return;
  if (Notification.permission !== 'granted') return;
  if (alert.severity !== 'critical' && !CRITICAL_ALERT_TYPES.has(alert.alertType)) return;

  const title = `ApisGuard Critical — ${hiveName}`;
  const body = `${alert.alertType.replace(/_/g, ' ')}: ${alert.message}`;

  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready
        .then((reg) =>
          reg.showNotification(title, {
            body,
            tag: `apisguard-${alert.id}`,
            requireInteraction: true,
          })
        )
        .catch(() => {
          new Notification(title, { body, tag: `apisguard-${alert.id}` });
        });
    } else {
      new Notification(title, { body, tag: `apisguard-${alert.id}` });
    }
  } catch {
    // Ignore notification delivery errors in restricted contexts
  }
}
