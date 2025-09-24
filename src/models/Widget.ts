export type WidgetType =
  | 'stocks'
  | 'sports'
  | 'weather'
  | 'quotes'
  | 'daylight';

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetSize {
  width: number;
  height: number;
}

export interface Widget {
  id: string;
  type: WidgetType;
  position: WidgetPosition;
  size: WidgetSize;
  isVisible: boolean;
  config: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWidgetRequest {
  type: WidgetType;
  position?: WidgetPosition;
  size?: WidgetSize;
  config?: Record<string, any>;
}

export interface UpdateWidgetRequest {
  position?: WidgetPosition;
  size?: WidgetSize;
  isVisible?: boolean;
  config?: Record<string, any>;
}
