import {
  ClearingEntry,
  ClearingEntryFilters,
  CreateClearingEntryDto,
  PaginatedResult,
} from '../models/clearing-entry.model';
import * as repo from '../repositories/clearing-entry.repository';

/**
 * Validates that a CreateClearingEntryDto has all required fields.
 * Throws an Error with a descriptive message if validation fails.
 */
function validateCreateDto(dto: CreateClearingEntryDto): void {
  const required: (keyof CreateClearingEntryDto)[] = [
    'dataUser',
    'dataHolder',
    'action',
    'transactionId',
  ];
  for (const field of required) {
    if (!dto[field]) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  const validActions = [
    'NEGOTIATION_REQUESTED',
    'NEGOTIATION_AGREED',
    'NEGOTIATION_FINALIZED',
    'NEGOTIATION_TERMINATED',
    'TRANSFER_REQUESTED',
    'TRANSFER_STARTED',
    'TRANSFER_COMPLETED',
    'TRANSFER_SUSPENDED',
    'TRANSFER_TERMINATED',
  ];
  if (!validActions.includes(dto.action)) {
    throw new Error(
      `Invalid action '${dto.action}'. Must be one of: ${validActions.join(', ')}`,
    );
  }

  if (dto.timestamp && isNaN(Date.parse(dto.timestamp))) {
    throw new Error(`Invalid timestamp format: '${dto.timestamp}'. Must be ISO 8601.`);
  }
}

/**
 * Logs a new clearing house entry.
 */
export async function logEntry(dto: CreateClearingEntryDto): Promise<ClearingEntry> {
  validateCreateDto(dto);
  return repo.createEntry(dto);
}

/**
 * Retrieves a clearing entry by ID. Throws 404-style error when not found.
 */
export async function getEntryById(id: string): Promise<ClearingEntry> {
  // Basic UUID format check
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidPattern.test(id)) {
    throw new NotFoundError(`Entry with id '${id}' not found`);
  }

  const entry = await repo.findEntryById(id);
  if (!entry) {
    throw new NotFoundError(`Entry with id '${id}' not found`);
  }
  return entry;
}

/**
 * Returns a paginated list of clearing entries applying the given filters.
 */
export async function listEntries(
  filters: ClearingEntryFilters,
): Promise<PaginatedResult<ClearingEntry>> {
  // Normalise pagination params
  const sanitised: ClearingEntryFilters = {
    ...filters,
    page: filters.page ? Math.max(1, Number(filters.page)) : 1,
    limit: filters.limit ? Math.min(100, Math.max(1, Number(filters.limit))) : 20,
  };
  return repo.findEntries(sanitised);
}

/**
 * Returns the full event trail for a given transaction (negotiation or transfer).
 */
export async function getTransactionHistory(
  transactionId: string,
): Promise<ClearingEntry[]> {
  return repo.findEntriesByTransactionId(transactionId);
}

/**
 * Typed error for "not found" situations — allows controllers to return 404.
 */
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}
