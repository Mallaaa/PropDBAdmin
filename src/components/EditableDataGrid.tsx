import React, { useState, useEffect, useRef } from "react";
import type { TableSchema, CellEdit } from "../types/db-admin.types";
import { cn } from "../../shadcn-ui/lib/utils";

interface EditableDataGridProps {
  schema: TableSchema;
  rows: Record<string, any>[];
  onCellChange: (edit: CellEdit) => void;
  editedCells?: Map<string, CellEdit>;
}

interface CellPosition {
  rowIndex: number;
  columnName: string;
}

// Validation error state
interface ValidationError {
  rowIndex: number;
  columnName: string;
  message: string;
}

export const EditableDataGrid: React.FC<EditableDataGridProps> = ({
  schema,
  rows,
  onCellChange,
  editedCells = new Map(),
}) => {
  const [editingCell, setEditingCell] = useState<CellPosition | null>(null);
  const [editValue, setEditValue] = useState<any>("");
  const [validationError, setValidationError] =
    useState<ValidationError | null>(null);
  const inputRef = useRef<
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
  >(null);

  // Focus input when editing starts
  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLInputElement) {
        inputRef.current.select();
      }
    }
  }, [editingCell]);

  // Helper to get primary key value for a row
  const getRowId = (row: Record<string, any>): any => {
    // Return the value of the first (and typically only) primary key
    const primaryKey = schema.primaryKeys[0];
    return row[primaryKey];
  };

  // Helper to generate unique key for tracking edits
  const getCellKey = (rowIndex: number, columnName: string): string => {
    return `${rowIndex}-${columnName}`;
  };

  // Helper to check if cell has been edited
  const isCellEdited = (rowIndex: number, columnName: string): boolean => {
    return editedCells.has(getCellKey(rowIndex, columnName));
  };

  // Validation functions
  const validateName = (value: string): string | null => {
    if (!value || value.trim() === "") {
      return null; // Empty is handled by nullable check
    }

    // Convert to string in case it's a number
    const stringValue = String(value);

    // Allow only alphabetic characters and spaces (no numbers!)
    const nameRegex = /^[a-zA-Z\s]+$/;

    if (!nameRegex.test(stringValue)) {
      return "Name must contain only letters and spaces";
    }

    return null;
  };

  const validateEmail = (value: string): string | null => {
    if (!value || value.trim() === "") {
      return null; // Empty is handled by nullable check
    }

    // Proper email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(value)) {
      return "Please enter a valid email address";
    }

    return null;
  };

  // Start editing a cell
  const handleCellClick = (
    rowIndex: number,
    columnName: string,
    currentValue: any,
  ) => {
    const column = schema.columns.find((col) => col.name === columnName);
    if (!column) return;

    // Clear any previous validation errors
    setValidationError(null);

    setEditingCell({ rowIndex, columnName });
    setEditValue(formatValueForEditing(currentValue, column.type));
  };

  // Format value for editing based on type
  const formatValueForEditing = (value: any, type: string) => {
    if (value == null) return "";

    if (type === "datetime" || type === "date") {
      const date = new Date(value);
      if (isNaN(date.getTime())) return "";

      const iso = date.toISOString();
      return type === "datetime" ? iso.slice(0, 16) : iso.slice(0, 10);
    }

    return value;
  };

  // Save the edited value
  const saveEdit = (immediateValue?: any, immediateCell?: CellPosition) => {
    const cellToEdit = immediateCell || editingCell;
    if (!cellToEdit) return;

    const { rowIndex, columnName } = cellToEdit;
    const row = rows[rowIndex];
    const column = schema.columns.find((col) => col.name === columnName);

    if (!column) return;

    const oldValue = row[columnName];
    let newValue = immediateValue !== undefined ? immediateValue : editValue;

    // Type conversion
    if (column.type === "number") {
      newValue = newValue === "" ? null : parseFloat(newValue);
      if (isNaN(newValue)) {
        setValidationError({
          rowIndex,
          columnName,
          message: "Invalid number value",
        });
        return;
      }
    } else if (column.type === "boolean") {
      // Handle radio button values for isActive and isAvailable
      if (columnName === "isActive") {
        newValue = newValue === "Active" || newValue === true;
      } else if (columnName === "isAvailable") {
        newValue = newValue === "Available" || newValue === true;
      } else {
        newValue = newValue === true || newValue === "true";
      }
    } else if (column.type === "datetime" || column.type === "date") {
      // Convert back to ISO string
      if (newValue) {
        newValue = new Date(newValue).toISOString();
      } else {
        newValue = null;
      }
    }

    // Nullable validation
    if (!column.nullable && (newValue === null || newValue === "")) {
      setValidationError({
        rowIndex,
        columnName,
        message: `${columnName} cannot be empty`,
      });
      return;
    }

    // Max length validation
    if (
      column.type === "string" &&
      column.maxLength &&
      newValue &&
      newValue.length > column.maxLength
    ) {
      setValidationError({
        rowIndex,
        columnName,
        message: `Cannot exceed ${column.maxLength} characters`,
      });
      return;
    }

    // Special validation for name columns (any column with 'name' in the title)
    if (columnName.toLowerCase().includes("name") && column.type === "string") {
      const nameError = validateName(newValue);
      if (nameError) {
        setValidationError({
          rowIndex,
          columnName,
          message: nameError,
        });
        return;
      }
    }

    // Special validation for email columns (any column with 'email' in the title)
    if (
      columnName.toLowerCase().includes("email") &&
      column.type === "string"
    ) {
      const emailError = validateEmail(newValue);
      if (emailError) {
        setValidationError({
          rowIndex,
          columnName,
          message: emailError,
        });
        return;
      }
    }

    // Only save if value actually changed
    if (oldValue !== newValue) {
      const cellEdit: CellEdit = {
        tableName: schema.tableName,
        rowIndex,
        columnName,
        rowId: getRowId(row),
        oldValue,
        newValue,
        timestamp: new Date(),
      };

      onCellChange(cellEdit);
    }

    // Clear validation error and editing state on success
    setValidationError(null);
    setEditingCell(null);
    setEditValue("");
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue("");
    setValidationError(null);
  };

  // Handle keyboard events
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      saveEdit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelEdit();
    }
  };

  // Render cell content based on type
  const renderCellContent = (
    value: any,
    columnType: string,
    columnName: string,
  ): React.ReactNode => {
    if (value === null || value === undefined) {
      return <span className="text-gray-400 italic">NULL</span>;
    }

    // Special rendering for orderStatus/orderedStatus
    if (columnName === "orderStatus" || columnName === "orderedStatus") {
      const statusColors: Record<string, string> = {
        Pending: "bg-yellow-100 text-yellow-800",
        Processing: "bg-blue-100 text-blue-800",
        Shipped: "bg-purple-100 text-purple-800",
        Delivered: "bg-green-100 text-green-800",
      };
      const colorClass = statusColors[value] || "bg-gray-100 text-gray-800";
      return (
        <span
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium",
            colorClass,
          )}
        >
          {value}
        </span>
      );
    }

    // Special rendering for isActive
    if (columnName === "isActive") {
      return (
        <span
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium",
            value ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800",
          )}
        >
          {value ? "Active" : "Inactive"}
        </span>
      );
    }

    // Special rendering for isAvailable
    if (columnName === "isAvailable") {
      return (
        <span
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium",
            value ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800",
          )}
        >
          {value ? "Available" : "Unavailable"}
        </span>
      );
    }

    switch (columnType) {
      case "boolean":
        return (
          <span
            className={cn(
              "px-2 py-0.5 rounded text-xs font-medium",
              value ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800",
            )}
          >
            {value ? "true" : "false"}
          </span>
        );

      case "datetime":
        try {
          return new Date(value).toLocaleString();
        } catch {
          return String(value);
        }

      case "date":
        try {
          return new Date(value).toLocaleDateString();
        } catch {
          return String(value);
        }

      case "number":
        return typeof value === "number"
          ? value.toLocaleString()
          : String(value);

      case "text": {
        const text = String(value);
        return text.length > 50 ? text.substring(0, 50) + "..." : text;
      }

      default:
        return String(value);
    }
  };

  // Render input based on column type
  const renderCellInput = (column: any, _value: any, rowIndex: number) => {
    const hasError =
      validationError?.rowIndex === rowIndex &&
      validationError?.columnName === column.name;

    const commonProps = {
      ref: inputRef as any,
      value: editValue,
      onKeyDown: handleKeyDown,
      className: cn(
        "w-full px-3 py-2 border-2 rounded-lg focus:outline-none focus:ring-2 shadow-sm bg-white transition-all",
        hasError
          ? "border-red-500 focus:ring-red-500 focus:border-red-500"
          : "border-blue-500 focus:ring-blue-500 focus:border-blue-500",
      ),
    };

    // Handle orderStatus/orderedStatus with dropdown
    if (column.name === "orderStatus" || column.name === "orderedStatus") {
      return (
        <select
          {...commonProps}
          ref={inputRef as React.RefObject<HTMLSelectElement>}
          value={editValue}
          onChange={(e) => {
            const newVal = e.target.value;
            setEditValue(newVal);
            setTimeout(() => {
              saveEdit(newVal, editingCell ?? undefined);
            }, 100);
          }}
          className={cn(
            "w-full px-3 py-2 border-2 rounded-lg focus:outline-none focus:ring-2 shadow-sm bg-white transition-all cursor-pointer",
            hasError
              ? "border-red-500 focus:ring-red-500 focus:border-red-500"
              : "border-blue-500 focus:ring-blue-500 focus:border-blue-500",
          )}
        >
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
        </select>
      );
    }

    // Handle isActive with radio buttons
    if (column.name === "isActive") {
      const currentValue =
        editValue === true || editValue === "Active" ? "Active" : "Inactive";

      return (
        <div className="flex items-center gap-4 py-1">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name={`isActive-${rowIndex}`}
              value="Active"
              checked={currentValue === "Active"}
              onChange={(e) => {
                const newVal = e.target.value;
                setEditValue(newVal);
                setTimeout(() => {
                  saveEdit(newVal, editingCell ?? undefined);
                }, 100);
              }}
              className="w-4 h-4 text-green-600 focus:ring-2 focus:ring-green-500 cursor-pointer"
            />
            <span className="text-sm font-medium text-gray-700 group-hover:text-green-700">
              Active
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name={`isActive-${rowIndex}`}
              value="Inactive"
              checked={currentValue === "Inactive"}
              onChange={(e) => {
                const newVal = e.target.value;
                setEditValue(newVal);
                setTimeout(() => {
                  saveEdit(newVal, editingCell ?? undefined);
                }, 100);
              }}
              className="w-4 h-4 text-gray-600 focus:ring-2 focus:ring-gray-500 cursor-pointer"
            />
            <span className="text-sm font-medium text-gray-700 group-hover:text-gray-700">
              Inactive
            </span>
          </label>
        </div>
      );
    }

    // Handle isAvailable with radio buttons
    if (column.name === "isAvailable") {
      const currentValue =
        editValue === true || editValue === "Available"
          ? "Available"
          : "Unavailable";

      return (
        <div className="flex items-center gap-4 py-1">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name={`isAvailable-${rowIndex}`}
              value="Available"
              checked={currentValue === "Available"}
              onChange={(e) => {
                const newVal = e.target.value;
                setEditValue(newVal);
                setTimeout(() => {
                  saveEdit(newVal, editingCell ?? undefined);
                }, 100);
              }}
              className="w-4 h-4 text-green-600 focus:ring-2 focus:ring-green-500 cursor-pointer"
            />
            <span className="text-sm font-medium text-gray-700 group-hover:text-green-700">
              Available
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name={`isAvailable-${rowIndex}`}
              value="Unavailable"
              checked={currentValue === "Unavailable"}
              onChange={(e) => {
                const newVal = e.target.value;
                setEditValue(newVal);
                setTimeout(() => {
                  saveEdit(newVal, editingCell ?? undefined);
                }, 100);
              }}
              className="w-4 h-4 text-red-600 focus:ring-2 focus:ring-red-500 cursor-pointer"
            />
            <span className="text-sm font-medium text-gray-700 group-hover:text-red-700">
              Unavailable
            </span>
          </label>
        </div>
      );
    }

    switch (column.type) {
      case "boolean":
        return (
          <input
            type="checkbox"
            checked={editValue === true || editValue === "true"}
            onChange={(e) => setEditValue(e.target.checked)}
            onKeyDown={handleKeyDown}
            onBlur={saveEdit}
            ref={inputRef as React.RefObject<HTMLInputElement>}
            className="w-4 h-4"
            autoFocus
          />
        );

      case "number":
        return (
          <input
            {...commonProps}
            type="number"
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={saveEdit}
            step="any"
          />
        );

      case "date":
        return (
          <input
            {...commonProps}
            type="date"
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={() => {
              // Delay blur to allow calendar picker to work
              setTimeout(() => saveEdit(), 100);
            }}
          />
        );

      case "datetime":
        return (
          <input
            {...commonProps}
            type="datetime-local"
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={() => {
              // Delay blur to allow datetime picker to work
              setTimeout(() => saveEdit(), 100);
            }}
          />
        );

      case "text":
        return (
          <textarea
            {...commonProps}
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={saveEdit}
            rows={3}
          />
        );

      default:
        return (
          <input
            {...commonProps}
            type="text"
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={saveEdit}
            maxLength={column.maxLength}
          />
        );
    }
  };

  if (rows.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">No data available</div>
    );
  }

  return (
    <div className="overflow-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full border-collapse">
        <thead className="bg-linear-to-br from-gray-50 to-gray-100 sticky top-0 z-10">
          <tr>
            {schema.columns.map((column) => (
              <th
                key={column.name}
                className={cn(
                  "px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b-2 border-gray-200",
                  column.isPrimaryKey &&
                    "bg-linear-to-br from-blue-50 to-blue-100/50",
                )}
              >
                <div className="flex items-center gap-2">
                  <span>{column.name}</span>
                  {column.isPrimaryKey && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold">
                      PK
                    </span>
                  )}
                  {!column.nullable && (
                    <span className="text-red-500 text-sm font-bold">*</span>
                  )}
                </div>
                <div className="text-[10px] text-gray-500 normal-case font-normal mt-1">
                  {column.type}
                  {column.maxLength && ` (${column.maxLength})`}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="hover:bg-sky-100 transition-colors duration-150"
            >
              {schema.columns.map((column) => {
                const isEditing =
                  editingCell?.rowIndex === rowIndex &&
                  editingCell?.columnName === column.name;
                const isEdited = isCellEdited(rowIndex, column.name);
                const isPrimaryKey = column.isPrimaryKey;
                const cellValue = isEdited
                  ? editedCells.get(getCellKey(rowIndex, column.name))?.newValue
                  : row[column.name];
                const hasError =
                  validationError?.rowIndex === rowIndex &&
                  validationError?.columnName === column.name;

                return (
                  <td
                    key={column.name}
                    className={cn(
                      "px-6 py-4 text-sm border-b border-gray-100",
                      column.type === "text"
                        ? "whitespace-normal"
                        : "whitespace-nowrap",
                      isPrimaryKey &&
                        "bg-blue-50/40 font-semibold text-blue-900",
                      isEdited &&
                        !isEditing &&
                        "bg-amber-50/70 border-l-4 border-l-amber-400",
                      !isPrimaryKey && !isEditing && "cursor-pointer",
                      isEditing && "border-2 border-orange-500",
                      hasError && "bg-red-50/50",
                    )}
                    onClick={() => {
                      if (!isPrimaryKey && !isEditing) {
                        handleCellClick(rowIndex, column.name, cellValue);
                      }
                    }}
                  >
                    {isEditing ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="space-y-1"
                      >
                        {renderCellInput(column, cellValue, rowIndex)}
                        {hasError && (
                          <div className="text-xs text-red-600 font-medium flex items-center gap-1 mt-1">
                            <svg
                              className="w-3 h-3"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                              />
                            </svg>
                            {validationError.message}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        {renderCellContent(cellValue, column.type, column.name)}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
