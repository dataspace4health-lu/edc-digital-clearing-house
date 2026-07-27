import { pool } from '../config/database';
import {
  ClearingEntry,
  ClearingAction,
  CreateClearingEntryDto,
  ClearingEntryFilters,
  PaginatedResult,
} from '../models/clearing-entry.model';

/**
 * Maps a raw database row (snake_case) to a ClearingEntry (camelCase).
 */
function mapRow(row: Record<string, unknown>): ClearingEntry {
  return {
    id: row['id'] as string,
    dataUser: row['data_user'] as string,
    dataHolder: row['data_holder'] as string,
    action: row['action'] as ClearingAction,
    transactionId: row['transaction_id'] as string,
    assetId: row['asset_id'] as string | undefined,
    contractId: row['contract_id'] as string | undefined,
    status: row['status'] as string | undefined,
    timestamp: row['timestamp'] as Date,
    metadata: row['metadata'] as Record<string, unknown> | undefined,
    createdAt: row['created_at'] as Date,
  };
}

/**
 * Inserts a new clearing entry into the database.
 */
export async function createEntry(dto: CreateClearingEntryDto): Promise<ClearingEntry> {
  const result = await pool.query(
    `INSERT INTO clearing_entries
       (data_user, data_holder, action, transaction_id, asset_id, contract_id, status, timestamp, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      dto.dataUser,
      dto.dataHolder,
      dto.action,
      dto.transactionId,
      dto.assetId ?? null,
      dto.contractId ?? null,
      dto.status ?? null,
      dto.timestamp ? new Date(dto.timestamp) : new Date(),
      dto.metadata ? JSON.stringify(dto.metadata) : null,
    ],
  );
  return mapRow(result.rows[0] as Record<string, unknown>);
}

/**
 * Retrieves a single clearing entry by its UUID.
 * Returns null when not found.
 */
export async function findEntryById(id: string): Promise<ClearingEntry | null> {
  const result = await pool.query('SELECT * FROM clearing_entries WHERE id = $1', [id]);
  if (result.rows.length === 0) return null;
  return mapRow(result.rows[0] as Record<string, unknown>);
}

/**
 * Returns a paginated list of clearing entries with optional filters.
 */
export async function findEntries(
  filters: ClearingEntryFilters,
): Promise<PaginatedResult<ClearingEntry>> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters.limit ?? 20));
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIdx = 1;

  if (filters.dataUser) {
    conditions.push(`data_user = $${paramIdx++}`);
    params.push(filters.dataUser);
  }
  if (filters.dataHolder) {
    conditions.push(`data_holder = $${paramIdx++}`);
    params.push(filters.dataHolder);
  }
  if (filters.action) {
    conditions.push(`action = $${paramIdx++}`);
    params.push(filters.action);
  }
  if (filters.transactionId) {
    conditions.push(`transaction_id = $${paramIdx++}`);
    params.push(filters.transactionId);
  }
  if (filters.assetId) {
    conditions.push(`asset_id = $${paramIdx++}`);
    params.push(filters.assetId);
  }
  if (filters.from) {
    conditions.push(`timestamp >= $${paramIdx++}`);
    params.push(new Date(filters.from));
  }
  if (filters.to) {
    conditions.push(`timestamp <= $${paramIdx++}`);
    params.push(new Date(filters.to));
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // Count query
  const countResult = await pool.query(
    `SELECT COUNT(*) AS total FROM clearing_entries ${where}`,
    params,
  );
  const total = parseInt((countResult.rows[0] as Record<string, string>)['total'], 10);

  // Data query
  const dataResult = await pool.query(
    `SELECT * FROM clearing_entries ${where}
     ORDER BY timestamp DESC
     LIMIT $${paramIdx++} OFFSET $${paramIdx++}`,
    [...params, limit, offset],
  );

  return {
    data: (dataResult.rows as Record<string, unknown>[]).map(mapRow),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Returns all entries for a given transaction ID (negotiation or transfer).
 */
export async function findEntriesByTransactionId(transactionId: string): Promise<ClearingEntry[]> {
  const result = await pool.query(
    'SELECT * FROM clearing_entries WHERE transaction_id = $1 ORDER BY timestamp ASC',
    [transactionId],
  );
  return (result.rows as Record<string, unknown>[]).map(mapRow);
}
