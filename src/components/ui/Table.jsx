import React from 'react';
import { clsx } from 'clsx';

const Table = ({
  data = [],
  columns = [],
  onRowClick,
  loading = false,
  emptyMessage = 'No data available',
  className = '',
}) => {
  if (loading) {
    return (
      <div className="table-container">
        <div className="spinner">
          <div className="loading" />
          <span className="ml-2">Loading...</span>
        </div>
      </div>
    );
  }
  
  if (data.length === 0) {
    return (
      <div className="table-container">
        <div className="card-body text-center text-muted">
          {emptyMessage}
        </div>
      </div>
    );
  }
  
  return (
    <div className="table-container">
      <table className={`table ${className}`}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} style={{ width: column.width }}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={clsx({
                'cursor-pointer hover': onRowClick,
              })}
              onClick={() => onRowClick?.(row, rowIndex)}
            >
              {columns.map((column, colIndex) => (
                <td key={colIndex}>
                  {column.render 
                    ? column.render(row[column.key], row, rowIndex)
                    : row[column.key]
                  }
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export { Table };
export default Table;
