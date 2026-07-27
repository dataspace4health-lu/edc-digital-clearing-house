import { Request, Response, NextFunction } from 'express';
import * as service from '../services/clearing-house.service';
import { ClearingAction, ClearingEntryFilters, CreateClearingEntryDto } from '../models/clearing-entry.model';

/**
 * POST /api/clearing-house/entries
 * Logs a new transaction event to the clearing house.
 */
export async function createEntry(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dto: CreateClearingEntryDto = req.body as CreateClearingEntryDto;
    const entry = await service.logEntry(dto);
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/clearing-house/entries
 * Returns a paginated list of clearing entries with optional filters.
 *
 * Query parameters:
 *   dataUser, dataHolder, action, transactionId, assetId,
 *   from (ISO 8601), to (ISO 8601), page, limit
 */
export async function listEntries(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string>;

    const filters: ClearingEntryFilters = {
      dataUser: q['dataUser'],
      dataHolder: q['dataHolder'],
      action: q['action'] as ClearingAction | undefined,
      transactionId: q['transactionId'],
      assetId: q['assetId'],
      from: q['from'],
      to: q['to'],
      page: q['page'] ? parseInt(q['page'], 10) : undefined,
      limit: q['limit'] ? parseInt(q['limit'], 10) : undefined,
    };

    const result = await service.listEntries(filters);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/clearing-house/entries/:id
 * Returns a single clearing entry by its UUID.
 */
export async function getEntryById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const entry = await service.getEntryById(id);
    res.status(200).json(entry);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/clearing-house/transactions/:transactionId
 * Returns the full event history for a given transaction (negotiation or transfer ID).
 */
export async function getTransactionHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { transactionId } = req.params;
    const entries = await service.getTransactionHistory(transactionId);
    res.status(200).json(entries);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/live
 * Liveness probe — returns 200 as long as the process is running.
 * Does NOT check database connectivity so the container is never restarted
 * due to a transient DB unavailability during startup or failover.
 */
export function liveCheck(_req: Request, res: Response): void {
  res.status(200).json({
    status: 'ok',
    service: 'edc-digital-clearing-house',
    timestamp: new Date().toISOString(),
  });
}

/**
 * GET /api/health
 * Readiness probe — verifies DB connectivity.
 * Returns 200 when the service is fully ready to serve traffic.
 */
export async function healthCheck(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { checkDatabaseHealth } = await import('../config/database');
    const dbHealthy = await checkDatabaseHealth();
    const status = dbHealthy ? 'ok' : 'degraded';
    res.status(dbHealthy ? 200 : 503).json({
      status,
      service: 'edc-digital-clearing-house',
      database: dbHealthy ? 'connected' : 'unavailable',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}
