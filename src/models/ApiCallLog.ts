export interface ApiCallLog {
  id: string;
  apiEndpoint: string;
  requestUrl: string;
  statusCode: number;
  responseTime: number;
  calledAt: Date;
  errorMessage?: string;
}

export interface CreateApiCallLogRequest {
  apiEndpoint: string;
  requestUrl: string;
  statusCode: number;
  responseTime: number;
  errorMessage?: string;
}

export interface ApiCallLogQueryOptions {
  apiEndpoint?: string;
  startDate?: Date;
  endDate?: Date;
  hasError?: boolean;
  limit?: number;
}
