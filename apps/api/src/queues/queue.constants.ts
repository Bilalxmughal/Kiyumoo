export const QUEUES = {
  SYNC:          'sync',
  ORDERS:        'orders',
  NOTIFICATIONS: 'notifications',
  INVOICE:       'invoice',
  REWARDS:       'rewards',
  ANALYTICS:     'analytics',
} as const;

export type QueueName = typeof QUEUES[keyof typeof QUEUES];
