import {
  Widget,
  CreateWidgetRequest,
  UpdateWidgetRequest,
  WidgetType,
} from '../models/Widget';
import { DatabaseService } from './DatabaseService';
import { v4 as uuidv4 } from 'uuid';

export class WidgetService {
  private db: DatabaseService;

  constructor() {
    this.db = DatabaseService.getInstance();
  }

  public async getAllWidgets(): Promise<Widget[]> {
    const rows = await this.db.all<any>(
      'SELECT * FROM widgets ORDER BY created_at DESC'
    );

    return rows.map(this.mapRowToWidget);
  }

  public async getWidgetById(id: string): Promise<Widget | null> {
    const row = await this.db.get<any>('SELECT * FROM widgets WHERE id = ?', [
      id,
    ]);

    return row ? this.mapRowToWidget(row) : null;
  }

  public async getWidgetsByType(type: WidgetType): Promise<Widget[]> {
    const rows = await this.db.all<any>(
      'SELECT * FROM widgets WHERE type = ? ORDER BY created_at DESC',
      [type]
    );

    return rows.map(this.mapRowToWidget);
  }

  public async getVisibleWidgets(): Promise<Widget[]> {
    const rows = await this.db.all<any>(
      'SELECT * FROM widgets WHERE is_visible = TRUE ORDER BY created_at DESC'
    );

    return rows.map(this.mapRowToWidget);
  }

  public async createWidget(request: CreateWidgetRequest): Promise<Widget> {
    const id = uuidv4();
    const now = new Date();
    const position = request.position || { x: 0, y: 0 };
    const size = request.size || { width: 200, height: 150 };
    const config = request.config || {};

    await this.db.run(
      `INSERT INTO widgets (id, type, position_x, position_y, width, height, is_visible, config, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        request.type,
        position.x,
        position.y,
        size.width,
        size.height,
        true,
        JSON.stringify(config),
        now.toISOString(),
        now.toISOString(),
      ]
    );

    return {
      id,
      type: request.type,
      position,
      size,
      isVisible: true,
      config,
      createdAt: now,
      updatedAt: now,
    };
  }

  public async updateWidget(
    id: string,
    request: UpdateWidgetRequest
  ): Promise<Widget | null> {
    const existing = await this.getWidgetById(id);
    if (!existing) {
      return null;
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (request.position !== undefined) {
      updates.push('position_x = ?', 'position_y = ?');
      params.push(request.position.x, request.position.y);
    }

    if (request.size !== undefined) {
      updates.push('width = ?', 'height = ?');
      params.push(request.size.width, request.size.height);
    }

    if (request.isVisible !== undefined) {
      updates.push('is_visible = ?');
      params.push(request.isVisible);
    }

    if (request.config !== undefined) {
      updates.push('config = ?');
      params.push(JSON.stringify(request.config));
    }

    const now = new Date();
    updates.push('updated_at = ?');
    params.push(now.toISOString());
    params.push(id);

    await this.db.run(
      `UPDATE widgets SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return await this.getWidgetById(id);
  }

  public async deleteWidget(id: string): Promise<boolean> {
    const existing = await this.getWidgetById(id);
    if (!existing) {
      return false;
    }

    await this.db.run('DELETE FROM widgets WHERE id = ?', [id]);
    return true;
  }

  public async hideWidget(id: string): Promise<boolean> {
    return (await this.updateWidget(id, { isVisible: false })) !== null;
  }

  public async showWidget(id: string): Promise<boolean> {
    return (await this.updateWidget(id, { isVisible: true })) !== null;
  }

  private mapRowToWidget(row: any): Widget {
    return {
      id: row.id,
      type: row.type as WidgetType,
      position: { x: row.position_x, y: row.position_y },
      size: { width: row.width, height: row.height },
      isVisible: Boolean(row.is_visible),
      config: JSON.parse(row.config || '{}'),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
