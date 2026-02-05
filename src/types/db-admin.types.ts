/**
 * Type definitions for DB Admin functionality
 * These types support dynamic table schemas and granular cell editing
 */

/**
 * Represents the data type of a column
 */
export type ColumnDataType = 
  | 'string' 
  | 'number' 
  | 'boolean' 
  | 'date' 
  | 'datetime' 
  | 'json' 
  | 'text';

/**
 * Defines the schema of a single column in a table
 */
export interface ColumnSchema {
  name: string;
  type: ColumnDataType;
  nullable: boolean;
  isPrimaryKey?: boolean;
  maxLength?: number;
  defaultValue?: any;
}

/**
 * Represents the complete schema of a table
 */
export interface TableSchema {
  tableName: string;
  columns: ColumnSchema[];
  primaryKeys: string[];
  rowCount: number;
}

/**
 * Parameters for pagination
 */
export interface PaginationParams {
  page: number;        // Current page (1-indexed)
  pageSize: number;    // Number of rows per page
  totalRows?: number;  // Total number of rows (optional, for display)
}

/**
 * Response containing paginated table data
 */
export interface PaginatedTableData {
  schema: TableSchema;
  rows: Record<string, any>[];  // Array of row objects with dynamic keys
  pagination: {
    currentPage: number;
    pageSize: number;
    totalRows: number;
    totalPages: number;
  };
}

/**
 * Represents a single cell edit operation with [row, column] coordinates
 */
export interface CellEdit {
  tableName: string;
  rowIndex: number;      // 0-indexed row position in current page
  columnName: string;    // Column name being edited
  rowId: any;            // Primary key value to identify the row (number or string)
  oldValue: any;         // Previous value
  newValue: any;         // New value
  timestamp: Date;       // When the edit was made
}

/**
 * Request to update a single cell
 */
export interface UpdateCellRequest {
  tableName: string;
  rowId: any;            // Primary key value to identify the row (number or string)
  columnName: string;
  value: any;
}

/**
 * Response after updating a cell
 */
export interface UpdateCellResponse {
  success: boolean;
  message?: string;
  updatedRow?: Record<string, any>;
}

/**
 * Response containing list of tables
 */
export interface GetTablesResponse {
  tables: TableSchema[];
}

/**
 * Request to get table data with pagination
 */
export interface GetTableDataRequest {
  tableName: string;
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
}

/**
 * Batch update request for multiple cell edits
 */
export interface BatchUpdateRequest {
  tableName: string;
  updates: Array<{
    rowId: any;          // Primary key value to identify the row (number or string)
    columnName: string;
    value: any;
  }>;
}

/**
 * Response for batch updates
 */
export interface BatchUpdateResponse {
  success: boolean;
  successCount: number;
  failureCount: number;
  message?: string;
  errors?: Array<{
    rowId: any;
    columnName: string;
    error: string;
  }>;
}
