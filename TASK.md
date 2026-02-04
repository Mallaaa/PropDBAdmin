# DB Admin Page - Coding Task

## Overview
Build a comprehensive database administration page that allows users to view and edit any table with any schema dynamically. The page should display tables in a grid format with granular cell-level editing capabilities and pagination.

## 🎯 Objectives

Your task is to build the following components and integrate them into a working DB Admin application:

1. **EditableDataGrid Component** - A grid that displays table data with inline cell editing
2. **Pagination Component** - Navigation controls for paginated data
3. **DBAdminPage** - The main page that orchestrates everything

## 📋 Requirements

### 1. EditableDataGrid Component
**Location**: `src/components/EditableDataGrid.tsx`

Create a reusable data grid component that:

- ✅ Accepts `schema` and `rows` as props (from `PaginatedTableData` type)
- ✅ Renders a table with column headers derived from the schema
- ✅ Displays data in a grid format (HTML table or CSS Grid)
- ✅ Supports **inline editing** of individual cells
  - Click on a cell to enter edit mode
  - Show appropriate input types based on column data type:
    - `string` → text input
    - `number` → number input
    - `boolean` → checkbox or toggle
    - `date`/`datetime` → date picker
    - `text` → textarea
- ✅ **Tracks cell edits** in [row, column] format using the `CellEdit` type
- ✅ Validates edits based on column schema (nullable, maxLength, etc.)
- ✅ Emits changes via an `onCellChange` callback prop
- ✅ Shows visual indicators for:
  - Edited cells (e.g., colored border or background)
  - Primary key columns (e.g., bold or different color)
  - Nullable vs non-nullable columns
- ✅ Handles different data types appropriately (dates, booleans, numbers)

**Props Interface**:
```typescript
interface EditableDataGridProps {
  schema: TableSchema;
  rows: Record<string, any>[];
  onCellChange: (edit: CellEdit) => void;
  editedCells?: Set<string>; // Optional: track which cells have been edited
}
```

**Key Features**:
- Use cell coordinates: `rowIndex` (0-based in current page) and `columnName`
- Store edits with primary key values (`rowId`) to identify the row globally
- Provide visual feedback during editing
- Handle keyboard navigation (Enter to save, Escape to cancel)

---

### 2. Pagination Component
**Location**: `src/components/Pagination.tsx`

Create a pagination component that:

- ✅ Displays current page number, page size, and total rows
- ✅ Shows page navigation buttons (First, Previous, Next, Last)
- ✅ Displays page info (e.g., "Page 3 of 15" or "Rows 21-30 of 150")
- ✅ Allows changing page size (dropdown with options like 10, 25, 50, 100)
- ✅ Disables navigation buttons appropriately (e.g., "Previous" on page 1)
- ✅ Emits events via callbacks:
  - `onPageChange(newPage: number)`
  - `onPageSizeChange(newSize: number)`

**Props Interface**:
```typescript
interface PaginationProps {
  currentPage: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}
```

---

### 3. DBAdminPage Component
**Location**: `src/pages/DBAdminPage.tsx`

Build the main page that brings everything together:

- ✅ Use **TanStack React Query** for data fetching:
  - `useQuery` to fetch list of tables from `dbProxyService.getTables()`
  - `useQuery` to fetch table data from `dbProxyService.getTableData()`
  - `useMutation` to update cells via `dbProxyService.updateCell()`
- ✅ Display a **table selector** (dropdown or list) to choose which table to view
- ✅ Render the `EditableDataGrid` component with fetched data
- ✅ Render the `Pagination` component with appropriate handlers
- ✅ Track all cell edits in state (using `CellEdit[]` or `Map`)
- ✅ Provide buttons to:
  - **Save Changes** - Apply all pending edits via mutation
  - **Discard Changes** - Reset all pending edits
- ✅ Show loading states while data is being fetched
- ✅ Show error messages if API calls fail
- ✅ Display a summary of pending changes (e.g., "3 cells modified")

**State Management**:
- Current selected table
- Current page and page size
- List of pending cell edits
- Edited cells tracking (for visual indicators)

**Query Keys** (example):
```typescript
['tables'] // for getTables
['tableData', tableName, page, pageSize] // for getTableData
```

---

## 🛠️ Technical Stack (Already Set Up)

- **React 19** - UI framework
- **TypeScript** - Type safety
- **TanStack React Query** - Data fetching and caching
- **Tailwind CSS** - Styling
- **Vite** - Build tool

### Available Resources

#### Type Definitions
All necessary types are defined in `src/types/db-admin.types.ts`:
- `TableSchema` - Table structure and column definitions
- `ColumnSchema` - Individual column metadata
- `PaginatedTableData` - Response format for table data
- `CellEdit` - Tracks granular [row, col] edits
- `UpdateCellRequest` - Request format for cell updates
- And more...

#### Server Proxy Service
The service layer is implemented in `src/services/db-proxy.service.ts`:

**Available Methods**:
```typescript
// Get list of all tables
dbProxyService.getTables(): Promise<GetTablesResponse>

// Get paginated data for a table
dbProxyService.getTableData({
  tableName: string,
  page: number,
  pageSize: number
}): Promise<PaginatedTableData>

// Update a single cell
dbProxyService.updateCell({
  tableName: string,
  rowId: Record<string, any>,
  columnName: string,
  value: any
}): Promise<UpdateCellResponse>

// Batch update multiple cells (optional)
dbProxyService.batchUpdate({
  tableName: string,
  updates: Array<{ rowId, columnName, value }>
}): Promise<BatchUpdateResponse>
```

**Note**: These are stub implementations that return mock data. They simulate network delays and provide sample tables (users, products, orders).

#### React Query Setup
The QueryClient is already configured in `src/main.tsx` with sensible defaults.

---

## 📝 Implementation Guidelines

### Getting Started

1. **Install dependencies** (if not already done):
   ```bash
   npm install @tanstack/react-query
   ```

2. **Start with the Pagination component** (simplest):
   - Create the basic UI
   - Wire up the callbacks
   - Test with dummy data

3. **Build the EditableDataGrid**:
   - Start with read-only grid rendering
   - Add click-to-edit functionality for one column type (e.g., string)
   - Expand to handle all column types
   - Add edit tracking and visual indicators
   - Implement validation

4. **Implement DBAdminPage**:
   - Set up React Query hooks
   - Connect to EditableDataGrid and Pagination
   - Add state management for edits
   - Implement save/discard functionality

### Best Practices

**Cell Edit Tracking**:
- Each edit should capture `[rowIndex, columnName]` coordinates
- Store the primary key values (`rowId`) to uniquely identify the row
- Track both old and new values for undo functionality
- Add timestamps for audit trails

**React Query Patterns**:
```typescript
// Example: Fetching tables
const { data: tablesData, isLoading, error } = useQuery({
  queryKey: ['tables'],
  queryFn: () => dbProxyService.getTables(),
});

// Example: Fetching table data with pagination
const { data: tableData } = useQuery({
  queryKey: ['tableData', tableName, page, pageSize],
  queryFn: () => dbProxyService.getTableData({ tableName, page, pageSize }),
  enabled: !!tableName, // Only run when table is selected
});

// Example: Update mutation
const updateMutation = useMutation({
  mutationFn: (request: UpdateCellRequest) => dbProxyService.updateCell(request),
  onSuccess: () => {
    // Invalidate and refetch
    queryClient.invalidateQueries({ queryKey: ['tableData', tableName] });
  },
});
```

**Styling Suggestions** (using Tailwind):
- Use `border-2 border-blue-500` for edited cells
- Use `font-bold` for primary key columns
- Use `bg-gray-50` for non-editable cells
- Use `hover:bg-gray-100` for hoverable cells
- Consider using shadcn/ui components (already installed) for buttons, dropdowns

**Performance Considerations**:
- Only render visible rows (pagination helps with this)
- Debounce rapid edits
- Use React.memo for grid cells if needed
- Batch updates when saving multiple edits

---

## ✅ Acceptance Criteria

Your implementation will be evaluated on:

- [ ] **Functionality**: All components work as specified
- [ ] **Type Safety**: Proper use of TypeScript types from `db-admin.types.ts`
- [ ] **React Query Integration**: Correct usage of queries and mutations
- [ ] **Edit Tracking**: Granular [row, col] edit capture with proper rowId tracking
- [ ] **User Experience**: 
  - Smooth editing experience
  - Clear visual feedback
  - Loading and error states handled
  - Pending changes are visible
- [ ] **Code Quality**:
  - Clean, readable code
  - Proper component organization
  - Reusable and maintainable
  - Comments for complex logic
- [ ] **Edge Cases**:
  - Empty tables
  - Tables with many columns
  - Different data types handled correctly
  - Validation errors displayed

---

## 🚀 Bonus Features (Optional)

If you finish early and want to go above and beyond:

- [ ] **Search/Filter**: Add filtering capabilities for table data
- [ ] **Sorting**: Click column headers to sort data
- [ ] **Bulk Edit**: Select multiple cells and edit them at once
- [ ] **Export**: Export table data to CSV/JSON
- [ ] **Undo/Redo**: Track edit history and allow undo/redo
- [ ] **Cell History**: Show who changed a cell and when (audit log)
- [ ] **Keyboard Shortcuts**: Navigate grid with arrow keys, Tab for next cell
- [ ] **Dark Mode**: Support dark mode theme
- [ ] **Optimistic Updates**: Show changes immediately before server confirms
- [ ] **Virtual Scrolling**: Handle very large datasets efficiently

---

## 📚 Resources

### Documentation
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

### Code References
- Type definitions: `src/types/db-admin.types.ts`
- Service layer: `src/services/db-proxy.service.ts`
- React Query setup: `src/main.tsx`

### Example Cell Edit Structure
```typescript
const cellEdit: CellEdit = {
  tableName: 'users',
  rowIndex: 2,  // 0-indexed position in current page
  columnName: 'email',
  rowId: { id: 23 },  // Primary key(s) to identify the row
  oldValue: 'old@example.com',
  newValue: 'new@example.com',
  timestamp: new Date(),
};
```

---

## 🐛 Testing Your Implementation

1. **Table Selection**: 
   - Switch between different tables (users, products, orders)
   - Verify data loads correctly

2. **Pagination**:
   - Navigate through pages
   - Change page size
   - Verify correct data range is displayed

3. **Cell Editing**:
   - Edit different types of cells (string, number, boolean, date)
   - Verify edited cells are visually marked
   - Check that validation works (nullable, maxLength)

4. **Save/Discard**:
   - Make multiple edits
   - Click Save and verify mutation is called
   - Click Discard and verify edits are reset

5. **Edge Cases**:
   - Try editing primary key columns (should these be editable?)
   - Edit the first and last rows on a page
   - Test with empty tables

---

## 📦 Deliverables

When you're done, ensure:

1. ✅ All three components are implemented
2. ✅ Code compiles without TypeScript errors
3. ✅ Application runs without console errors
4. ✅ Basic functionality works end-to-end
5. ✅ Code is committed to Git with clear commit messages

---

## 💡 Tips

- **Start Simple**: Get basic rendering working first, then add interactivity
- **Console Log**: Use console.log liberally to debug React Query and state changes
- **DevTools**: Install React Query DevTools to see query states
- **Incremental**: Build one feature at a time and test before moving on
- **Ask Questions**: If types or APIs are unclear, check the source files

---

## 🎓 Learning Outcomes

By completing this task, you will:
- Master TanStack React Query for data fetching
- Build complex, reusable React components
- Work with dynamic data structures (any table shape)
- Implement granular state tracking
- Handle TypeScript with complex types
- Create production-quality UI components

---

Good luck! 🚀

Remember: The infrastructure is built, now bring it to life with great UI components!
