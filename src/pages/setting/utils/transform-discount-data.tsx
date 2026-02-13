import { Iconify } from 'src/components/iconify';

export function createDiscountTransform() {
  return function transformDiscountData(d: any) {
    return {
      id: d.id,
      bill_name: d.name || '—',
      bill_type: d.type === 'percentage' ? 'Percentage' : 'Fixed Amount',
      bill_value:
        d.type === 'percentage' ? (
          `${d.percentage}%`
        ) : (
          <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Iconify icon="lucide-saudi-riyal" width={12} height={12} />
            {d.amount}
          </span>
        ),
      bill_duration:
        d.durationType === 'limited_period'
          ? `${d.period} ${d.periodUnit}${d.period > 1 ? '' : ''} (Limited)`
          : d.durationType === 'one_time'
            ? 'One-time'
            : d.durationType === 'forever'
              ? 'Forever'
              : '—',
      bill_plan: d.itemPriceId || '—',
      bill_status: d.isActive ? 'Active' : 'Inactive',
      bill_applyOn: d.applyOn === 'specific_item_price' ? 'Specific Item Price' : d.applyOn,
      ...d,
    };
  };
}
