import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUES } from '../queue.constants';

export interface AnalyticsEvent {
  userId?: string;
  event: string;
  properties: Record<string, unknown>;
  timestamp: string;
}

@Processor(QUEUES.ANALYTICS)
export class AnalyticsProcessor extends WorkerHost {
  private readonly logger = new Logger(AnalyticsProcessor.name);

  async process(job: Job<AnalyticsEvent>) {
    this.logger.debug(`Analytics: ${job.data.event}`);
    // TODO: write to analytics store
  }
}
