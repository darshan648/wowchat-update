import React, { useState, useEffect } from 'react';

import {
  Box,
  Alert,
  Stack,
  Table,
  Paper,
  Button,
  TableRow,
  Skeleton,
  TableBody,
  TableCell,
  TableHead,
  Typography,
} from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';
import { useGetTrasactionListMutation } from 'src/pages/setting/components/billing/slice/billingApi';

const TransactionListTable: React.FC = () => {
  const { t } = useTranslate('translation');

  const [getTrasactionList] = useGetTrasactionListMutation();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(0);
  const limit = 5;

  const fetchTransactions = async (currentPage: number) => {
    setLoading(true);
    setError(null);

    try {
      const offset = currentPage * limit;

      const response = await getTrasactionList({
        filters: [
          { fieldname: 'limit', filterType: 'equal', value: limit },
          { fieldname: 'offset', filterType: 'equal', value: offset },
        ],
      }).unwrap();

      setTransactions(response?.data?.transactions || []);
    } catch (err: any) {
      console.error('Failed to fetch transaction data:', err);
      setError(err?.message || 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(page);
  }, [page]);

  const renderSkeletonRows = () =>
    Array.from(new Array(limit)).map((_, index) => (
      <TableRow key={index}>
        {Array.from(new Array(4)).map((__, colIndex) => (
          <TableCell key={colIndex}>
            <Skeleton variant="text" width="80%" />
          </TableCell>
        ))}
      </TableRow>
    ));

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        {t('BALANCE_TRANSACTIONS')}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!error && (
        <>
          <Paper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('ID')}</TableCell>
                  <TableCell>{t('NOTES')}</TableCell>
                  {/* <TableCell>Client Name</TableCell> */}
                  {/* <TableCell>{t("TYPE")}</TableCell> */}
                  {/* <TableCell>{t("STATUS")}</TableCell> */}
                  <TableCell>{t('AMOUNT')}</TableCell>
                  <TableCell>{t('DATE')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading
                  ? renderSkeletonRows()
                  : transactions.map((txn) => {
                      const formattedDate = convertUTCToLocal(txn.c_dt);

                      return (
                        <TableRow key={txn.id}>
                          <TableCell>{txn.id}</TableCell>
                          <TableCell>{txn.notes}</TableCell>
                          {/* <TableCell>{txn.clients_name}</TableCell> */}
                          {/* <TableCell>{txn.type}</TableCell> */}
                          {/* <TableCell>{txn.status}</TableCell> */}
                          <TableCell>{txn.amount}</TableCell>
                          <TableCell>
                            {' '}
                            <Typography variant="body2"> {formattedDate?.date}</Typography>
                            <Typography variant="body2" sx={{ ml: 3, fontSize: '0.75rem' }}>
                              {formattedDate.time}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      );
                    })}
              </TableBody>
            </Table>
          </Paper>

          {!loading && !error && transactions.length === 0 && (
            <Typography mt={2}>No transactions found.</Typography>
          )}

          {/* Pagination Controls - Centered */}
          <Stack direction="row" spacing={2} justifyContent="center" mt={3}>
            <Button
              variant="outlined"
              disabled={page === 0 || loading}
              onClick={() => setPage((prev) => prev - 1)}
            >
              {t('PREVIOUS')}
            </Button>
            <Button
              variant="outlined"
              disabled={transactions.length < limit || loading}
              onClick={() => setPage((prev) => prev + 1)}
            >
              {t('NEXT')}
            </Button>
          </Stack>
        </>
      )}
    </Box>
  );
};

export default TransactionListTable;
