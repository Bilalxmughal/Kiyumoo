import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '../queue.constants';

export interface NotificationJob {
  userId: string;
  type: 'order_confirmed' | 'order_shipped' | 'order_delivered' | 'promo';
  title: string;
  body: string;
  data?: Record<string, string>;
}

@Processor(QUEUES.NOTIFICATIONS)
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  async process(job: Job<NotificationJob>) {
    this.logger.log(`Notification job ${job.id}: ${job.data.type} → user ${job.data.userId}`);
    // TODO: FCM integration
  }
}
