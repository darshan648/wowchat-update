import { useState } from 'react';
import { m } from 'framer-motion';

import Grid from '@mui/material/Grid2';
import { Box, Card, Chip, Stack, Avatar, Typography, CardContent } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { PaymentBillingAddress } from '../../../shared/ui/billing-address';

type AddonSectionProps = {
  title: string;
  description: string;
  chipLabel: string;
  icon: string;
  itemType: string;
  addonsData: any[];
  handleNewAddonAdd: (addon: any) => void;
  condition?: boolean;
  renderCard?: (
    option: any,
    index: number,
    setShowAll: React.Dispatch<React.SetStateAction<boolean>>,
    showAll: boolean
  ) => JSX.Element;
  allCoupons?: any[];
  isTenant?: boolean;
};

export const AddonSection: React.FC<AddonSectionProps> = ({
  title,
  description,
  chipLabel,
  icon,
  itemType,
  addonsData,
  handleNewAddonAdd,
  condition = true,
  renderCard,
  allCoupons = [],
  isTenant = false,
}) => {
  const [showAll, setShowAll] = useState<boolean>(false);
  const { t } = useTranslate('translation');
  if (!addonsData.some((addOn) => addOn.item_type === itemType) || !condition) return null;

  // flatten options
  const options = addonsData
    .filter((addOn) => addOn.item_type === itemType)
    .flatMap((addOn) =>
      addOn.options.map((option: any, optionIndex: number) => ({
        ...option,
        categoryTitle: addOn.title,
        categoryDescription: addOn.description,
        item_type: addOn.item_type,
        optionIndex,
      }))
    )
    // ✅ Apply sorting only for plans
    .sort((a: any, b: any) => {
      if (itemType !== 'plan') return 0; // don’t sort other sections

      // Step 1: monthly first, then yearly
      if (a.period_unit === 'month' && b.period_unit === 'year') return -1;
      if (a.period_unit === 'year' && b.period_unit === 'month') return 1;

      // Step 2: Plan hierarchy → Startup → Business → Enterprise
      const order = ['startup', 'business', 'enterprise'];
      const aIndex = order.findIndex((k) => a.label.toLowerCase().includes(k));
      const bIndex = order.findIndex((k) => b.label.toLowerCase().includes(k));

      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      return 0;
    });

  return (
    <Box>
      {/* Section Header */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Avatar
          sx={(theme) => ({
            bgcolor: theme.palette.primary.main,
            width: 40,
            height: 40,
          })}
        >
          <Iconify icon={icon} width={20} />
        </Avatar>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Box>
        <Chip label={chipLabel} color="primary" size="small" sx={{ fontWeight: 600 }} />
      </Stack>

      {/* Cards */}
      <Grid container spacing={3}>
        {options.map((option, index) =>
          renderCard ? (
            renderCard(option, index, setShowAll, showAll)
          ) : (
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 4 }} key={option.id}>
              <m.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card
                  elevation={0}
                  sx={(theme) => ({
                    borderRadius: 3,
                    border: `1px solid ${theme.palette.divider}`,
                    transition: 'all 0.3s ease-in-out',
                    position: 'relative',
                    overflow: 'hidden',
                    minHeight: 120,
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: theme.shadows[8],
                      borderColor: theme.palette.primary.main,
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 4,
                      background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
                    },
                  })}
                >
                  <CardContent sx={{ p: 3, position: 'relative' }}>
                    <Box
                      sx={{
                        mb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <Avatar
                        sx={(theme) => ({
                          bgcolor: theme.palette.primary.main,
                          width: 40,
                          height: 40,
                        })}
                      >
                        <Iconify icon={icon} width={20} />
                      </Avatar>
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 600, fontSize: '1rem', mb: 0.5 }}
                      >
                        {option.label}
                      </Typography>
                    </Box>
                    <PaymentBillingAddress
                      AddOn={{
                        title: option.categoryTitle,
                        description: option.categoryDescription,
                        options: [option],
                      }}
                      handleNewAddonAdd={handleNewAddonAdd}
                      isTenant={isTenant}
                      // itemType={itemType === 'charge' ? 'Bundle' : 'Add-ons'}
                      itemType={itemType}
                      allCoupons={allCoupons}
                    />
                  </CardContent>
                </Card>
              </m.div>
            </Grid>
          )
        )}
      </Grid>
    </Box>
  );
};
