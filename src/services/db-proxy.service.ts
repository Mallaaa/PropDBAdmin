import type {
    GetTablesResponse,
    GetTableDataRequest,
    PaginatedTableData,
    UpdateCellRequest,
    UpdateCellResponse,
    BatchUpdateRequest,
    BatchUpdateResponse,
    TableSchema,
    ColumnDataType,
} from "../types/db-admin.types";

/**
 * ServerProxy - Service class for DB Admin API calls
 *
 * This class provides stub implementations that return mock data.
 * In production, these would make actual HTTP calls to your backend API.
 *
 */
export class ServerProxy {
    constructor() {}

    /**
     * Stub: Get list of all available tables
     *
     * In production, this would call: GET /api/tables
     *
     * @param request - Optional schema filter
     * @returns Promise with list of tables and their schemas
     */
    async getTables(): Promise<GetTablesResponse> {
        // Simulate network delay
        await this.delay(300);

        // STUB DATA - Replace with actual API call
        const mockTables: TableSchema[] = [
            {
                tableName: "users",
                columns: [
                    { name: "id", type: "number", nullable: false, isPrimaryKey: true },
                    { name: "username", type: "string", nullable: false, maxLength: 50 },
                    { name: "email", type: "string", nullable: false, maxLength: 100 },
                    { name: "isActive", type: "boolean", nullable: false, defaultValue: true },
                    { name: "createdAt", type: "datetime", nullable: false },
                ],
                primaryKeys: ["id"],
                rowCount: 1250,
            },
            {
                tableName: "products",
                columns: [
                    { name: "id", type: "number", nullable: false, isPrimaryKey: true },
                    { name: "name", type: "string", nullable: false, maxLength: 200 },
                    { name: "description", type: "text", nullable: true },
                    { name: "price", type: "number", nullable: false },
                    { name: "stock", type: "number", nullable: false, defaultValue: 0 },
                    { name: "isAvailable", type: "boolean", nullable: false, defaultValue: true },
                ],
                primaryKeys: ["id"],
                rowCount: 543,
            },
            {
                tableName: "orders",
                columns: [
                    { name: "orderId", type: "number", nullable: false, isPrimaryKey: true },
                    { name: "userId", type: "number", nullable: false },
                    { name: "orderDate", type: "datetime", nullable: false },
                    { name: "totalAmount", type: "number", nullable: false },
                    { name: "status", type: "string", nullable: false, maxLength: 50 },
                ],
                primaryKeys: ["orderId"],
                rowCount: 3421,
            },
        ];

        return {
            tables: mockTables,
        };
    }

    async getTableSchema(tableName: string): Promise<TableSchema | null> {
        const tablesResponse = await this.getTables();
        const table = tablesResponse.tables.find((t) => t.tableName === tableName) || null;
        return table;
    }

    /**
     * Stub: Get paginated data for a specific table
     *
     * In production, this would call: GET /api/tables/:tableName/data
     *
     * @param request - Table name and pagination params
     * @returns Promise with paginated table data
     */
    async getTableData(request: GetTableDataRequest): Promise<PaginatedTableData> {
        // Simulate network delay
        await this.delay(400);

        // STUB DATA - Replace with actual API call
        const { tableName, page, pageSize } = request;

        // Generate mock data based on table name
        const mockData = this.generateMockTableData(tableName, page, pageSize);

        return mockData;
    }

    /**
     * Stub: Update a single cell value
     *
     * In production, this would call: PATCH /api/tables/:tableName/cell
     *
     * @param request - Cell update information
     * @returns Promise with update result
     */
    async updateCell(request: UpdateCellRequest): Promise<UpdateCellResponse> {
        // Simulate network delay
        await this.delay(200);

        // STUB IMPLEMENTATION - Replace with actual API call
        console.log("Updating cell:", request);

        // Simulate validation
        if (!request.columnName || request.rowId === undefined) {
            return {
                success: false,
                message: "Invalid request: missing columnName or rowId",
            };
        }

        // Mock successful update
        return {
            success: true,
            message: "Cell updated successfully",
            updatedRow: {
                ...request.rowId,
                [request.columnName]: request.value,
            },
        };
    }

    /**
     * Stub: Batch update multiple cells
     *
     * In production, this would call: PATCH /api/tables/:tableName/batch
     *
     * @param request - Batch update information
     * @returns Promise with batch update results
     */
    async batchUpdate(request: BatchUpdateRequest): Promise<BatchUpdateResponse> {
        // Simulate network delay
        await this.delay(500);

        // STUB IMPLEMENTATION - Replace with actual API call
        console.log("Batch updating cells:", request);

        return {
            success: true,
            successCount: request.updates.length,
            failureCount: 0,
        };
    }

    /**
     * Helper: Simulate network delay
     */
    private delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    /**
     * Helper: Generate mock table data for development/testing
     * Replace this with actual API calls in production
     */
    private generateMockTableData(
        tableName: string,
        page: number,
        pageSize: number,
    ): PaginatedTableData {
        const tableConfigs: Record<string, any> = {
            users: {
                schema: {
                    tableName: "users",
                    columns: [
                        {
                            name: "id",
                            type: "number" as ColumnDataType,
                            nullable: false,
                            isPrimaryKey: true,
                        },
                        { name: "username", type: "string" as ColumnDataType, nullable: false },
                        { name: "email", type: "string" as ColumnDataType, nullable: false },
                        { name: "isActive", type: "boolean" as ColumnDataType, nullable: false },
                        { name: "createdAt", type: "datetime" as ColumnDataType, nullable: false },
                    ],
                    primaryKeys: ["id"],
                    rowCount: 1250,
                },
                generator: (index: number) => ({
                    id: (page - 1) * pageSize + index + 1,
                    username: `user${(page - 1) * pageSize + index + 1}`,
                    email: `user${(page - 1) * pageSize + index + 1}@example.com`,
                    isActive: Math.random() > 0.3,
                    createdAt: new Date(2024, 0, 1 + index).toISOString(),
                }),
            },
            products: {
                schema: {
                    tableName: "products",
                    columns: [
                        {
                            name: "id",
                            type: "number" as ColumnDataType,
                            nullable: false,
                            isPrimaryKey: true,
                        },
                        { name: "name", type: "string" as ColumnDataType, nullable: false },
                        { name: "description", type: "text" as ColumnDataType, nullable: true },
                        { name: "price", type: "number" as ColumnDataType, nullable: false },
                        { name: "stock", type: "number" as ColumnDataType, nullable: false },
                        { name: "isAvailable", type: "boolean" as ColumnDataType, nullable: false },
                    ],
                    primaryKeys: ["id"],
                    rowCount: 543,
                },
                generator: (index: number) => ({
                    id: (page - 1) * pageSize + index + 1,
                    name: `Product ${(page - 1) * pageSize + index + 1}`,
                    description: `Description for product ${(page - 1) * pageSize + index + 1}`,
                    price: Math.round((Math.random() * 1000 + 10) * 100) / 100,
                    stock: Math.floor(Math.random() * 100),
                    isAvailable: Math.random() > 0.2,
                }),
            },
            orders: {
                schema: {
                    tableName: "orders",
                    columns: [
                        {
                            name: "orderId",
                            type: "number" as ColumnDataType,
                            nullable: false,
                            isPrimaryKey: true,
                        },
                        { name: "userId", type: "number" as ColumnDataType, nullable: false },
                        { name: "orderDate", type: "datetime" as ColumnDataType, nullable: false },
                        { name: "totalAmount", type: "number" as ColumnDataType, nullable: false },
                        { name: "status", type: "string" as ColumnDataType, nullable: false },
                    ],
                    primaryKeys: ["orderId"],
                    rowCount: 3421,
                },
                generator: (index: number) => ({
                    orderId: (page - 1) * pageSize + index + 1,
                    userId: Math.floor(Math.random() * 100) + 1,
                    orderDate: new Date(2024, 0, 1 + index).toISOString(),
                    totalAmount: Math.round((Math.random() * 500 + 20) * 100) / 100,
                    status: ["pending", "processing", "shipped", "delivered"][
                        Math.floor(Math.random() * 4)
                    ],
                }),
            },
        };

        const config = tableConfigs[tableName] || tableConfigs.users;
        const totalRows = config.schema.rowCount;
        const totalPages = Math.ceil(totalRows / pageSize);

        // Generate rows for current page
        const rows = Array.from(
            { length: Math.min(pageSize, totalRows - (page - 1) * pageSize) },
            (_, i) => config.generator(i),
        );

        return {
            schema: config.schema,
            rows,
            pagination: {
                currentPage: page,
                pageSize,
                totalRows,
                totalPages,
            },
        };
    }
}

// Export singleton instance
export const dbProxyService = new ServerProxy();
