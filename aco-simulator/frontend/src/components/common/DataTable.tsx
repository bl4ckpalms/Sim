import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export interface DataTableColumn<T = any> {
  id: string;
  label: string;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
  format?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
}

export interface DataTableRow {
  [key: string]: any;
}

interface DataTableProps {
  columns: DataTableColumn[];
  rows: DataTableRow[];
  title?: string;
  className?: string;
  emptyMessage?: string;
  maxHeight?: number;
}

const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  boxShadow: theme.shadows[2],
  overflow: 'hidden',
}));

const StyledTable = styled(Table)({
  minWidth: 650,
});

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  '& .MuiTableCell-head': {
    color: theme.palette.primary.contrastText,
    fontWeight: 600,
    fontSize: '0.875rem',
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover,
  },
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));

const EmptyState = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
  textAlign: 'center',
  color: theme.palette.text.secondary,
}));

const TitleContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

/**
 * DataTable component for displaying healthcare metrics and tabular data
 * Provides consistent styling, accessibility, and responsive design
 */
export const DataTable: React.FC<DataTableProps> = ({
  columns,
  rows,
  title,
  className,
  emptyMessage = 'No data available',
  maxHeight = 400,
}) => {
  const renderCellContent = (column: DataTableColumn, row: DataTableRow) => {
    const value = row[column.id];
    
    if (column.format) {
      return column.format(value, row);
    }

    if (typeof value === 'boolean') {
      return (
        <Chip
          label={value ? 'Yes' : 'No'}
          color={value ? 'success' : 'default'}
          size="small"
        />
      );
    }

    if (typeof value === 'number') {
      return value.toLocaleString();
    }

    return value?.toString() || '-';
  };

  return (
    <StyledTableContainer className={className} sx={{ maxHeight }}>
      {title && (
        <TitleContainer>
          <Typography variant="h6" component="h2" fontWeight={600}>
            {title}
          </Typography>
        </TitleContainer>
      )}
      
      {rows.length === 0 ? (
        <EmptyState>
          <Typography variant="body1">{emptyMessage}</Typography>
        </EmptyState>
      ) : (
        <StyledTable stickyHeader aria-label="healthcare data table">
          <StyledTableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align || 'left'}
                  style={{ minWidth: column.minWidth }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </StyledTableHead>
          <TableBody>
            {rows.map((row, index) => (
              <StyledTableRow key={index}>
                {columns.map((column) => (
                  <TableCell
                    key={`${column.id}-${index}`}
                    align={column.align || 'left'}
                  >
                    {renderCellContent(column, row)}
                  </TableCell>
                ))}
              </StyledTableRow>
            ))}
          </TableBody>
        </StyledTable>
      )}
    </StyledTableContainer>
  );
};

export default DataTable;