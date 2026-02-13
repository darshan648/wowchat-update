import { Table, TableRow, TableHead, TableBody, TableCell, Typography } from '@mui/material';

import { formatPrice } from '../../../utils/format-price';

type Props = {
  lineItems: any[];
};

export function InvoiceItemsTable({ lineItems }: Props) {
  return (
    <>
      <Typography sx={{ fontSize: 12, fontWeight: 'bold', marginBottom: 2, direction: 'ltr' }}>
        البند / Items
      </Typography>
      <Table sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow sx={{ backgroundColor: 'grey.50' }}>
            <TableCell sx={{ fontWeight: 'bold', width: '5%' }}>#</TableCell>
            <TableCell sx={{ fontWeight: 'bold', width: '30%' }}>البند / Description</TableCell>
            <TableCell sx={{ fontWeight: 'bold', width: '10%', textAlign: 'center' }}>
              الكمية / Qty
            </TableCell>
            <TableCell sx={{ fontWeight: 'bold', width: '15%', textAlign: 'right' }}>
              سعر الوحدة / Unit Price
            </TableCell>
            <TableCell sx={{ fontWeight: 'bold', width: '10%', textAlign: 'right' }}>
              الخصم / Discount
            </TableCell>
            <TableCell sx={{ fontWeight: 'bold', width: '15%', textAlign: 'right' }}>
              الضريبة / VAT
            </TableCell>
            <TableCell sx={{ fontWeight: 'bold', width: '15%', textAlign: 'right' }}>
              الإجمالي / Total
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {lineItems?.map((row: any, index: number) => {
            const itemTotal = row.unit_amount * row.quantity;
            const itemDiscount = row.discount_amount || 0;
            const itemTax = row.tax_amount || 0;
            const itemFinalTotal = itemTotal - itemDiscount + itemTax;

            return (
              <TableRow key={index}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                    {row.title || row.description || 'Service Item'}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {row.description || 'وصف البند'}
                  </Typography>
                </TableCell>
                <TableCell sx={{ textAlign: 'center' }}>{row.quantity || 0}</TableCell>
                <TableCell sx={{ textAlign: 'right' }}>
                  {formatPrice(row.unit_amount) || 0}
                </TableCell>
                <TableCell sx={{ textAlign: 'right' }}>{formatPrice(itemDiscount)}</TableCell>
                <TableCell sx={{ textAlign: 'right' }}>
                  <Typography variant="body2">{itemTax}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    (0% VAT)
                  </Typography>
                </TableCell>
                <TableCell sx={{ textAlign: 'right', fontWeight: 'bold' }}>
                  {formatPrice(itemFinalTotal)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
}
