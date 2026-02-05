/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { dbProxyService } from "../services/db-proxy.service";
import { EditableDataGrid } from "../components/EditableDataGrid";
import { Pagination } from "../components/Pagination";
import { Select } from "../components/Select";
import type { CellEdit, BatchUpdateRequest } from "../types/db-admin.types";
import {
  Save,
  X,
  Database,
  AlertCircle,
  Loader2,
  Table2,
  Columns3,
} from "lucide-react";

export const DBAdminPage: React.FC = () => {
  const queryClient = useQueryClient();

  // State management
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [pendingEdits, setPendingEdits] = useState<Map<string, CellEdit>>(
    new Map(),
  );

  // Query: Get all tables
  const {
    data: tablesData,
    isLoading: isLoadingTables,
    error: tablesError,
  } = useQuery({
    queryKey: ["tables"],
    queryFn: () => dbProxyService.getTables(),
  });

  // Query: Get table data with pagination
  const {
    data: tableData,
    isLoading: isLoadingTableData,
    error: tableDataError,
    isFetching: isFetchingTableData,
  } = useQuery({
    queryKey: ["tableData", selectedTable, currentPage, pageSize],
    queryFn: () => {
      if (!selectedTable) return null;
      return dbProxyService.getTableData({
        tableName: selectedTable,
        page: currentPage,
        pageSize,
      });
    },
    enabled: !!selectedTable,
  });

  // Mutation: Batch update cells
  const batchUpdateMutation = useMutation({
    mutationFn: (request: BatchUpdateRequest) =>
      dbProxyService.batchUpdate(request),
    onSuccess: () => {
      // Clear pending edits
      setPendingEdits(new Map());

      // Refetch table data
      if (selectedTable) {
        queryClient.invalidateQueries({
          queryKey: ["tableData", selectedTable, currentPage, pageSize],
        });
      }
    },
    onError: (error) => {
      console.error("Batch update failed:", error);
      alert("Failed to save changes. Please try again.");
    },
  });

  // Helper to generate unique key for tracking edits
  const getCellKey = (rowIndex: number, columnName: string): string => {
    return `${rowIndex}-${columnName}`;
  };

  // Handle cell change
  const handleCellChange = (edit: CellEdit) => {
    const key = getCellKey(edit.rowIndex, edit.columnName);
    const newEdits = new Map(pendingEdits);
    newEdits.set(key, edit);
    setPendingEdits(newEdits);
  };

  // Handle save changes
  const handleSaveChanges = async () => {
    if (!selectedTable || pendingEdits.size === 0) return;

    const updates = Array.from(pendingEdits.values()).map((edit) => ({
      rowId: edit.rowId,
      columnName: edit.columnName,
      value: edit.newValue,
    }));

    const request: BatchUpdateRequest = {
      tableName: selectedTable,
      updates,
    };

    batchUpdateMutation.mutate(request);
  };

  // Handle discard changes
  const handleDiscardChanges = () => {
    setPendingEdits(new Map());
  };

  // Handle table selection
  const handleTableSelect = (tableName: string) => {
    setSelectedTable(tableName);
    setCurrentPage(1);
    setPendingEdits(new Map());
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  // Calculate statistics
  const editCount = pendingEdits.size;
  const hasUnsavedChanges = editCount > 0;

  // Render loading state
  if (isLoadingTables) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-gray-600">Loading tables...</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (tablesError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center text-red-600">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p>Error loading tables: {(tablesError as Error).message}</p>
        </div>
      </div>
    );
  }
  const tables = tablesData?.tables || [];

  const tableOptions = tables.map((table) => ({
    value: table.tableName,
    label: table.tableName,
    subtitle: `${table.rowCount} rows · ${table.columns.length} columns`,
  }));

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-blue-50/30 to-gray-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-full mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="flex items-center gap-3 shrink-0">
                <div className="p-2 bg-linear-to-br from-blue-600 to-blue-700 rounded-xl shadow-lg shadow-blue-600/20">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-linear-to-br from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    DB Admin
                  </h1>
                  <p className="text-sm text-gray-500">
                    Database Management Interface
                  </p>
                </div>
              </div>

              {/* Table Selector */}
              <div className="flex-1 max-w-md ml-8">
                <div className="flex items-center gap-2 mb-1">
                  <Table2 className="w-4 h-4 text-gray-500" />
                  <label className="text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Select Table
                  </label>
                </div>
                <Select
                  value={selectedTable}
                  onChange={handleTableSelect}
                  options={tableOptions}
                  placeholder="Choose a table to view and edit..."
                />
              </div>
            </div>

            {hasUnsavedChanges && (
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-amber-900">
                    {editCount} unsaved {editCount === 1 ? "change" : "changes"}
                  </span>
                </div>
                <button
                  onClick={handleDiscardChanges}
                  disabled={batchUpdateMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 shadow-sm"
                >
                  <X className="w-4 h-4" />
                  Discard
                </button>
                <button
                  onClick={handleSaveChanges}
                  disabled={batchUpdateMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-whitebg-linear-to-br from-blue-600 to-blue-700 rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 shadow-lg shadow-blue-600/30"
                >
                  {batchUpdateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-full mx-auto px-6 py-6">
        {!selectedTable ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-16 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 mx-auto mb-6 bg-linear-to-br from-blue-100 to-blue-50 rounded-2xl flex items-center justify-center">
                <Database className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Select a table to get started
              </h3>
              <p className="text-gray-500 mb-6">
                Use the dropdown above to choose a table and start viewing and
                editing your data
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                <Columns3 className="w-4 h-4" />
                <span>
                  {tables.length} {tables.length === 1 ? "table" : "tables"}{" "}
                  available
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            {/* Table Header */}
            <div className="px-6 py-5 border-b border-gray-200 bg-linear-to-br from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedTable}
                    </h2>
                    {(isLoadingTableData || isFetchingTableData) && (
                      <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                    )}
                  </div>
                  {tableData && (
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Columns3 className="w-4 h-4" />
                        <span className="font-medium">
                          {tableData.schema.columns.length}
                        </span>{" "}
                        columns
                      </div>
                      <div className="w-1 h-1 bg-gray-300 rounded-full" />
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Table2 className="w-4 h-4" />
                        <span className="font-medium">
                          {tableData.pagination.totalRows.toLocaleString()}
                        </span>{" "}
                        total rows
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Error State */}
            {tableDataError && (
              <div className="px-6 py-16 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-2xl mb-4">
                  <AlertCircle className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Error loading table data
                </h3>
                <p className="text-red-600 max-w-md mx-auto">
                  {(tableDataError as Error).message}
                </p>
              </div>
            )}

            {/* Data Grid */}
            {tableData && !tableDataError && (
              <>
                <div className="overflow-x-auto max-h-[calc(100vh-400px)] overflow-y-auto">
                  <EditableDataGrid
                    schema={tableData.schema}
                    rows={tableData.rows}
                    onCellChange={handleCellChange}
                    editedCells={pendingEdits}
                  />
                </div>

                {/* Pagination */}
                <Pagination
                  currentPage={tableData.pagination.currentPage}
                  totalPages={tableData.pagination.totalPages}
                  totalRows={tableData.pagination.totalRows}
                  pageSize={tableData.pagination.pageSize}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                />
              </>
            )}

            {/* Loading State */}
            {isLoadingTableData && (
              <div className="px-6 py-16 text-center">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                <p className="text-gray-600 font-medium">
                  Loading table data...
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Please wait while we fetch your data
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
