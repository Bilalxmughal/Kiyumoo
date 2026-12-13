export type UUID = string;
export type ISODateString = string;
export type PKR = number; // integer minor units (paisas)

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ApiError {
  statusCode: number;
  error: string;
  code: string;
  message: string;
  details?: string[];
  requestId: string;
  timestamp: ISODateString;
}
