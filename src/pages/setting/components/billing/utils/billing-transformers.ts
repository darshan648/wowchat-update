import type { TFunction } from 'i18next';

export function parseOptionValue(name: string): string | number {
  if (!name) return '';
  const match = name.match(/\d[\d,]*/);
  return match ? parseInt(match[0].replace(/,/g, ''), 10) : name.toLowerCase().replace(/\s+/g, '_');
}

export function getDescription(type: string, t: TFunction): string {
  switch (type.toLowerCase()) {
    case 'charge':
      return t('DESC_CHARGE');
    default:
      return t('DESC_DEFAULT');
  }
}

export function formatAddonLabel(name: string, id: string, t: TFunction): string {
  const firstPart = (name || '').split(' – ')[0].replace(/_/g, ' ');
  const match = firstPart.match(/bundle\s*(\d+)/i);

  if (match) {
    return `${t('BUNDLE')} ${match[1]} ${t('MINUTES')}`;
  }

  return String(
    t((id || '').replace(/-/g, '_').toUpperCase(), {
      defaultValue: firstPart,
      returnObjects: false,
    })
  );
}

export interface AddonGroup {
  key: string;
  title: string;
  item_type: string;
  description: string;
  options: any[];
}

export function transformAddons(rawData: any[], t: TFunction): AddonGroup[] {
  if (!rawData) return [];

  const grouped = rawData.reduce(
    (acc: any, item: any) => {
      const type = item.item_type || 'other';

      if (!acc[type]) {
        let title = type;
        if (type === 'charge') title = t('BUNDLE');
        if (type === 'addon') title = t('ADDONS');

        acc[type] = {
          key: type.toLowerCase(),
          title,
          item_type: type,
          description: getDescription(type, t),
          options: [],
        };
      }

      acc[type].options.push({
        id: item?.id || '',
        value: parseOptionValue(item.name || ''),
        label: formatAddonLabel(item?.name || '', item?.id || '', t),
        price: item?.price || 0,
        item_type: type,
        currency_code: item?.currency_code,
        amount: item?.amount,
        unit_price: item?.unit_price,
        // Pass through plan specific fields
        ...(type === 'plan' && {
          active: item?.active || false,
          features: item?.features || [],
          period_unit: item?.period_unit || 'month',
          item_price: item?.item_price, // Preserve original if needed
          categoryTitle: item?.categoryTitle, // Preserve UI grouping info if present
          categoryDescription: item?.categoryDescription,
        }),
      });

      return acc;
    },
    {} as Record<string, AddonGroup>
  );

  return Object.values(grouped);
}
