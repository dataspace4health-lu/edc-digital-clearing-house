/**
 * Enum of all trackable EDC transaction actions.
 * Covers both the negotiation and transfer lifecycle phases.
 */
export enum ClearingAction {
  // Contract negotiation lifecycle
  NEGOTIATION_REQUESTED = 'NEGOTIATION_REQUESTED',
  NEGOTIATION_AGREED = 'NEGOTIATION_AGREED',
  NEGOTIATION_FINALIZED = 'NEGOTIATION_FINALIZED',
  NEGOTIATION_TERMINATED = 'NEGOTIATION_TERMINATED',

  // Data transfer lifecycle
  TRANSFER_REQUESTED = 'TRANSFER_REQUESTED',
  TRANSFER_STARTED = 'TRANSFER_STARTED',
  TRANSFER_COMPLETED = 'TRANSFER_COMPLETED',
  TRANSFER_SUSPENDED = 'TRANSFER_SUSPENDED',
  TRANSFER_TERMINATED = 'TRANSFER_TERMINATED',
}

/**
 * Full clearing entry as stored in the database.
 */
export interface ClearingEntry {
  /** UUID primary key */
  id: string;
  /** DID or connector URL of the data consumer */
  dataUser: string;
  /** DID or connector URL of the data provider */
  dataHolder: string;
  /** Type of transaction event */
  action: ClearingAction;
  /** EDC contract negotiation ID or transfer process ID */
  transactionId: string;
  /** EDC asset / data product ID (may be null during early negotiation) */
  assetId?: string;
  /** Contract agreement ID (populated after negotiation finalized) */
  contractId?: string;
  /** EDC state string (e.g. FINALIZED, COMPLETED, TERMINATED) */
  status?: string;
  /** When the event occurred (ISO 8601) */
  timestamp: Date;
  /** Arbitrary additional context stored as JSONB */
  metadata?: Record<string, unknown>;
  /** Row insertion time */
  createdAt: Date;
}

/**
 * Payload accepted by POST /api/clearing-house/entries.
 */
export interface CreateClearingEntryDto {
  dataUser: string;
  dataHolder: string;
  action: ClearingAction;
  transactionId: string;
  assetId?: string;
  contractId?: string;
  status?: string;
  /** Defaults to server time when not provided */
  timestamp?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Query filters accepted by GET /api/clearing-house/entries.
 */
export interface ClearingEntryFilters {
  dataUser?: string;
  dataHolder?: string;
  action?: ClearingAction;
  transactionId?: string;
  assetId?: string;
  /** ISO 8601 lower bound (inclusive) */
  from?: string;
  /** ISO 8601 upper bound (inclusive) */
  to?: string;
  /** Page number (1-based, default: 1) */
  page?: number;
  /** Items per page (default: 20, max: 100) */
  limit?: number;
}

/**
 * Paginated list response.
 */
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
