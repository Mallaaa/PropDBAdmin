import type {
  GetTablesResponse,
  GetTableDataRequest,
  PaginatedTableData,
  UpdateCellRequest,
  UpdateCellResponse,
  BatchUpdateRequest,
  BatchUpdateResponse,
  TableSchema,
} from "../types/db-admin.types";

/**
 * Static table data storage
 */
const STATIC_USERS_DATA = [
  {
    id: 1,
    username: "john_doe",
    email: "john.doe@example.com",
    isActive: true,
    createdAt: "2024-01-15T10:30:00.000Z",
  },
  {
    id: 2,
    username: "jane_smith",
    email: "jane.smith@example.com",
    isActive: true,
    createdAt: "2024-02-20T14:20:00.000Z",
  },
  {
    id: 3,
    username: "bob_johnson",
    email: "bob.j@example.com",
    isActive: false,
    createdAt: "2024-03-10T09:15:00.000Z",
  },
  {
    id: 4,
    username: "alice_williams",
    email: "alice.w@example.com",
    isActive: true,
    createdAt: "2024-01-25T11:45:00.000Z",
  },
  {
    id: 5,
    username: "charlie_brown",
    email: "charlie.b@example.com",
    isActive: true,
    createdAt: "2024-04-05T16:30:00.000Z",
  },
  {
    id: 6,
    username: "diana_prince",
    email: "diana.p@example.com",
    isActive: true,
    createdAt: "2024-02-14T08:20:00.000Z",
  },
  {
    id: 7,
    username: "ethan_hunt",
    email: "ethan.h@example.com",
    isActive: false,
    createdAt: "2024-03-22T13:10:00.000Z",
  },
  {
    id: 8,
    username: "fiona_green",
    email: "fiona.g@example.com",
    isActive: true,
    createdAt: "2024-05-01T10:00:00.000Z",
  },
  {
    id: 9,
    username: "george_miller",
    email: "george.m@example.com",
    isActive: true,
    createdAt: "2024-01-30T15:45:00.000Z",
  },
  {
    id: 10,
    username: "helen_clark",
    email: "helen.c@example.com",
    isActive: true,
    createdAt: "2024-04-18T12:30:00.000Z",
  },
  {
    id: 11,
    username: "ian_malcolm",
    email: "ian.m@example.com",
    isActive: false,
    createdAt: "2024-05-10T09:20:00.000Z",
  },
  {
    id: 12,
    username: "julia_roberts",
    email: "julia.r@example.com",
    isActive: true,
    createdAt: "2024-02-28T14:50:00.000Z",
  },
  {
    id: 13,
    username: "kevin_hart",
    email: "kevin.h@example.com",
    isActive: true,
    createdAt: "2024-03-15T11:15:00.000Z",
  },
  {
    id: 14,
    username: "laura_palmer",
    email: "laura.p@example.com",
    isActive: true,
    createdAt: "2024-04-22T16:40:00.000Z",
  },
  {
    id: 15,
    username: "michael_scott",
    email: "michael.s@example.com",
    isActive: true,
    createdAt: "2024-01-12T10:10:00.000Z",
  },
];

const STATIC_PRODUCTS_DATA = [
  {
    id: 1,
    name: "Laptop Pro X1",
    description: "High-performance laptop for professionals",
    price: 1299.99,
    stock: 45,
    isAvailable: true,
  },
  {
    id: 2,
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse with precision tracking",
    price: 29.99,
    stock: 120,
    isAvailable: true,
  },
  {
    id: 3,
    name: "USB-C Hub",
    description: "Multi-port USB-C hub with HDMI and Ethernet",
    price: 49.99,
    stock: 0,
    isAvailable: false,
  },
  {
    id: 4,
    name: "Gaming Keyboard",
    description: "Mechanical RGB gaming keyboard",
    price: 89.99,
    stock: 67,
    isAvailable: true,
  },
  {
    id: 5,
    name: 'Monitor 27"',
    description: "4K UHD 27-inch display with HDR",
    price: 349.99,
    stock: 23,
    isAvailable: true,
  },
  {
    id: 6,
    name: "Webcam HD",
    description: "1080p webcam with auto-focus",
    price: 79.99,
    stock: 88,
    isAvailable: true,
  },
  {
    id: 7,
    name: "Office Chair",
    description: "Ergonomic office chair with lumbar support",
    price: 199.99,
    stock: 15,
    isAvailable: true,
  },
  {
    id: 8,
    name: "Desk Lamp",
    description: "LED desk lamp with adjustable brightness",
    price: 34.99,
    stock: 52,
    isAvailable: true,
  },
  {
    id: 9,
    name: "External SSD 1TB",
    description: "Portable SSD with fast transfer speeds",
    price: 129.99,
    stock: 0,
    isAvailable: false,
  },
  {
    id: 10,
    name: "Headphones Pro",
    description: "Noise-cancelling over-ear headphones",
    price: 199.99,
    stock: 34,
    isAvailable: true,
  },
  {
    id: 11,
    name: "Smartphone Stand",
    description: "Adjustable aluminum phone stand",
    price: 19.99,
    stock: 145,
    isAvailable: true,
  },
  {
    id: 12,
    name: "Cable Organizer",
    description: "Cable management solution for desk",
    price: 12.99,
    stock: 200,
    isAvailable: true,
  },
  {
    id: 13,
    name: 'Tablet 10"',
    description: "Android tablet with stylus support",
    price: 399.99,
    stock: 28,
    isAvailable: true,
  },
  {
    id: 14,
    name: "Printer All-in-One",
    description: "Wireless printer with scanner and copier",
    price: 249.99,
    stock: 18,
    isAvailable: true,
  },
  {
    id: 15,
    name: "Backpack Laptop",
    description: "Water-resistant laptop backpack",
    price: 59.99,
    stock: 76,
    isAvailable: true,
  },
  {
    id: 16,
    name: "Smart Watch",
    description: "Fitness tracker with heart rate monitor",
    price: 299.99,
    stock: 41,
    isAvailable: true,
  },
  {
    id: 17,
    name: "Power Bank 20000mAh",
    description: "High-capacity portable charger",
    price: 39.99,
    stock: 93,
    isAvailable: true,
  },
  {
    id: 18,
    name: "Bluetooth Speaker",
    description: "Waterproof portable speaker",
    price: 69.99,
    stock: 55,
    isAvailable: true,
  },
];

const STATIC_ORDERS_DATA = [
  {
    orderId: 1001,
    userId: 1,
    orderDate: "2024-05-20T10:30:00.000Z",
    totalAmount: 1299.99,
    status: "delivered",
  },
  {
    orderId: 1002,
    userId: 2,
    orderDate: "2024-05-21T14:15:00.000Z",
    totalAmount: 59.98,
    status: "delivered",
  },
  {
    orderId: 1003,
    userId: 3,
    orderDate: "2024-05-22T09:45:00.000Z",
    totalAmount: 89.99,
    status: "pending",
  },
  {
    orderId: 1004,
    userId: 4,
    orderDate: "2024-05-19T16:20:00.000Z",
    totalAmount: 699.98,
    status: "delivered",
  },
  {
    orderId: 1005,
    userId: 5,
    orderDate: "2024-05-23T11:30:00.000Z",
    totalAmount: 199.99,
    status: "shipped",
  },
  {
    orderId: 1006,
    userId: 6,
    orderDate: "2024-05-24T13:40:00.000Z",
    totalAmount: 599.97,
    status: "processing",
  },
  {
    orderId: 1007,
    userId: 7,
    orderDate: "2024-05-18T08:50:00.000Z",
    totalAmount: 79.99,
    status: "delivered",
  },
  {
    orderId: 1008,
    userId: 8,
    orderDate: "2024-05-25T15:25:00.000Z",
    totalAmount: 399.99,
    status: "shipped",
  },
  {
    orderId: 1009,
    userId: 9,
    orderDate: "2024-05-26T10:15:00.000Z",
    totalAmount: 599.98,
    status: "processing",
  },
  {
    orderId: 1010,
    userId: 10,
    orderDate: "2024-05-17T12:30:00.000Z",
    totalAmount: 139.96,
    status: "delivered",
  },
  {
    orderId: 1011,
    userId: 11,
    orderDate: "2024-05-27T14:45:00.000Z",
    totalAmount: 69.99,
    status: "delivered",
  },
  {
    orderId: 1012,
    userId: 12,
    orderDate: "2024-05-28T09:20:00.000Z",
    totalAmount: 119.97,
    status: "pending",
  },
  {
    orderId: 1013,
    userId: 13,
    orderDate: "2024-05-16T16:35:00.000Z",
    totalAmount: 249.99,
    status: "delivered",
  },
  {
    orderId: 1014,
    userId: 14,
    orderDate: "2024-05-29T11:50:00.000Z",
    totalAmount: 119.98,
    status: "shipped",
  },
  {
    orderId: 1015,
    userId: 15,
    orderDate: "2024-05-30T13:10:00.000Z",
    totalAmount: 64.95,
    status: "processing",
  },
];

/**
 * ServerProxy - Service class for DB Admin API calls
 *
 * This class provides stub implementations that return static mock data.
 * In production, these would make actual HTTP calls to your backend API.
 *
 */
export class ServerProxy {
  // Internal storage for static data (allows for updates)
  private usersData: typeof STATIC_USERS_DATA;
  private productsData: typeof STATIC_PRODUCTS_DATA;
  private ordersData: typeof STATIC_ORDERS_DATA;

  constructor() {
    // Initialize with static data (creating copies to allow modifications)
    this.usersData = JSON.parse(JSON.stringify(STATIC_USERS_DATA));
    this.productsData = JSON.parse(JSON.stringify(STATIC_PRODUCTS_DATA));
    this.ordersData = JSON.parse(JSON.stringify(STATIC_ORDERS_DATA));
  }

  /**
   * Get list of all available tables
   *
   * In production, this would call: GET /api/tables
   *
   * @returns Promise with list of tables and their schemas
   */
  async getTables(): Promise<GetTablesResponse> {
    // Simulate network delay
    await this.delay(300);

    const mockTables: TableSchema[] = [
      {
        tableName: "users",
        columns: [
          { name: "id", type: "number", nullable: false, isPrimaryKey: true },
          { name: "username", type: "string", nullable: false, maxLength: 50 },
          { name: "email", type: "string", nullable: false, maxLength: 100 },
          {
            name: "isActive",
            type: "boolean",
            nullable: false,
            defaultValue: true,
          },
          { name: "created_At", type: "datetime", nullable: false },
        ],
        primaryKeys: ["id"],
        rowCount: this.usersData.length,
      },
      {
        tableName: "products",
        columns: [
          { name: "id", type: "number", nullable: false, isPrimaryKey: true },
          { name: "name", type: "string", nullable: false, maxLength: 200 },
          { name: "description", type: "text", nullable: true },
          { name: "price", type: "number", nullable: false },
          { name: "stock", type: "number", nullable: false, defaultValue: 0 },
          {
            name: "isAvailable",
            type: "boolean",
            nullable: false,
            defaultValue: true,
          },
        ],
        primaryKeys: ["id"],
        rowCount: this.productsData.length,
      },
      {
        tableName: "orders",
        columns: [
          {
            name: "orderId",
            type: "number",
            nullable: false,
            isPrimaryKey: true,
          },
          { name: "userId", type: "number", nullable: false },
          { name: "orderDate", type: "datetime", nullable: false },
          { name: "totalAmount", type: "number", nullable: false },
          { name: "status", type: "string", nullable: false, maxLength: 50 },
        ],
        primaryKeys: ["orderId"],
        rowCount: this.ordersData.length,
      },
    ];

    return {
      tables: mockTables,
    };
  }

  /**
   * Get schema for a specific table
   *
   * @param tableName - Name of the table
   * @returns Promise with table schema or null if not found
   */
  async getTableSchema(tableName: string): Promise<TableSchema | null> {
    const tablesResponse = await this.getTables();
    const table =
      tablesResponse.tables.find((t) => t.tableName === tableName) || null;
    return table;
  }

  /**
   * Get paginated data for a specific table
   *
   * In production, this would call: GET /api/tables/:tableName/data
   *
   * @param request - Table name and pagination params
   * @returns Promise with paginated table data
   */
  async getTableData(
    request: GetTableDataRequest,
  ): Promise<PaginatedTableData> {
    // Simulate network delay
    await this.delay(400);

    const { tableName, page, pageSize } = request;

    // Get static data based on table name
    let allRows: any[] = [];
    let schema: TableSchema;

    switch (tableName) {
      case "users":
        allRows = this.usersData;
        schema = {
          tableName: "users",
          columns: [
            { name: "id", type: "number", nullable: false, isPrimaryKey: true },
            {
              name: "username",
              type: "string",
              nullable: false,
              maxLength: 50,
            },
            { name: "email", type: "string", nullable: false, maxLength: 100 },
            {
              name: "isActive",
              type: "boolean",
              nullable: false,
              defaultValue: true,
            },
            { name: "createdAt", type: "datetime", nullable: false },
          ],
          primaryKeys: ["id"],
          rowCount: allRows.length,
        };
        break;

      case "products":
        allRows = this.productsData;
        schema = {
          tableName: "products",
          columns: [
            { name: "id", type: "number", nullable: false, isPrimaryKey: true },
            { name: "name", type: "string", nullable: false, maxLength: 200 },
            { name: "description", type: "text", nullable: true },
            { name: "price", type: "number", nullable: false },
            { name: "stock", type: "number", nullable: false, defaultValue: 0 },
            {
              name: "isAvailable",
              type: "boolean",
              nullable: false,
              defaultValue: true,
            },
          ],
          primaryKeys: ["id"],
          rowCount: allRows.length,
        };
        break;

      case "orders":
        allRows = this.ordersData;
        schema = {
          tableName: "orders",
          columns: [
            {
              name: "orderId",
              type: "number",
              nullable: false,
              isPrimaryKey: true,
            },
            { name: "userId", type: "number", nullable: false },
            { name: "orderDate", type: "datetime", nullable: false },
            { name: "totalAmount", type: "number", nullable: false },
            { name: "status", type: "string", nullable: false, maxLength: 50 },
          ],
          primaryKeys: ["orderId"],
          rowCount: allRows.length,
        };
        break;

      default:
        throw new Error(`Unknown table: ${tableName}`);
    }

    // Calculate pagination
    const totalRows = allRows.length;
    const totalPages = Math.ceil(totalRows / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalRows);

    // Get rows for current page
    const rows = allRows.slice(startIndex, endIndex);

    return {
      schema,
      rows,
      pagination: {
        currentPage: page,
        pageSize,
        totalRows,
        totalPages,
      },
    };
  }

  /**
   * Update a single cell value
   *
   * In production, this would call: PATCH /api/tables/:tableName/cell
   *
   * @param request - Cell update information
   * @returns Promise with update result
   */
  async updateCell(request: UpdateCellRequest): Promise<UpdateCellResponse> {
    // Simulate network delay
    await this.delay(200);

    const { tableName, columnName, rowId, value } = request;

    // Validate request
    if (!columnName || rowId === undefined) {
      return {
        success: false,
        message: "Invalid request: missing columnName or rowId",
      };
    }

    try {
      // Get the appropriate data array and primary key field
      let dataArray: any[];
      let primaryKeyField: string;

      switch (tableName) {
        case "users":
          dataArray = this.usersData;
          primaryKeyField = "id";
          break;
        case "products":
          dataArray = this.productsData;
          primaryKeyField = "id";
          break;
        case "orders":
          dataArray = this.ordersData;
          primaryKeyField = "orderId";
          break;
        default:
          return {
            success: false,
            message: `Unknown table: ${tableName}`,
          };
      }

      // Find the row to update
      const rowIndex = dataArray.findIndex(
        (row) => row[primaryKeyField] === rowId,
      );

      if (rowIndex === -1) {
        return {
          success: false,
          message: `Row with ${primaryKeyField}=${rowId} not found`,
        };
      }

      // Update the cell value
      dataArray[rowIndex][columnName] = value;

      return {
        success: true,
        message: "Cell updated successfully",
        updatedRow: { ...dataArray[rowIndex] },
      };
    } catch (error) {
      return {
        success: false,
        message: `Update failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      };
    }
  }

  /**
   * Batch update multiple cells
   *
   * In production, this would call: PATCH /api/tables/:tableName/batch
   *
   * @param request - Batch update information
   * @returns Promise with batch update results
   */
  async batchUpdate(request: BatchUpdateRequest): Promise<BatchUpdateResponse> {
    // Simulate network delay
    await this.delay(500);

    const { tableName, updates } = request;

    let successCount = 0;
    let failureCount = 0;
    const errors: Array<{ rowId: any; columnName: string; error: string }> = [];

    // Process each update
    for (const update of updates) {
      const result = await this.updateCell({
        tableName,
        columnName: update.columnName,
        rowId: update.rowId,
        value: update.value,
      });

      if (result.success) {
        successCount++;
      } else {
        failureCount++;
        errors.push({
          rowId: update.rowId,
          columnName: update.columnName,
          error: result.message || "Unknown error",
        });
      }
    }

    return {
      success: failureCount === 0,
      successCount,
      failureCount,
      message:
        failureCount === 0
          ? "All updates completed successfully"
          : `${successCount} updates succeeded, ${failureCount} failed`,
      errors: errors.length > 0 ? errors : undefined,
    };
  }

  /**
   * Helper: Simulate network delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const dbProxyService = new ServerProxy();
