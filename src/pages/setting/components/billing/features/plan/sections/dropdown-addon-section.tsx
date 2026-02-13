import { m } from 'framer-motion';
import React, { useState } from 'react';

import Grid from '@mui/material/Grid2';
import { Box, Card, Chip, Stack, Avatar, TextField, Typography, CardContent } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { AddonSelector } from '../../../shared/ui/form-controls';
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
  allCoupons?: any[];
  isTenant?: boolean;
};

export const DropdownAddonSection: React.FC<AddonSectionProps> = ({
  title,
  description,
  chipLabel,
  icon,
  itemType,
  addonsData,
  handleNewAddonAdd,
  condition = true,
  allCoupons = [],
  isTenant = false,
}) => {
  const { t } = useTranslate('translation');

  const filteredAddons = addonsData?.filter((addOn) => addOn?.item_type === itemType) || [];

  // ✅ Manage both selected options & coupons
  const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>(() => {
    const record: Record<string, any> = {};
    filteredAddons.forEach((addOn) => {
      record[addOn.title] = addOn.options?.[0] || null; // default to first option
    });
    return record;
  });

  if (!filteredAddons.length || !condition) return null;

  return (
    <Box
      sx={{
        width: {
          md: '100%', // medium screens
          lg: '100%', // large screens and up
          xl: '45%',
        },
      }}
    >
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

      <Grid container spacing={3}>
        {filteredAddons.map((addOn, idx) => {
          const selectedOption = selectedOptions[addOn.title] || null;

          // ✅ Options logic (depends on isTenant)
          const finalOptions = addOn.options || [];

          return (
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }} key={addOn.title}>
              <m.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
              >
                <Card
                  elevation={0}
                  sx={(theme) => ({
                    borderRadius: 3,
                    border: `1px solid ${theme.palette.divider}`,
                    transition: 'all 0.3s ease-in-out',
                    position: 'relative',
                    overflow: 'hidden',
                    minHeight: 180,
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
                    <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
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
                        {addOn.title}
                      </Typography>
                    </Box>

                    {/* Autocomplete for addon options */}
                    <AddonSelector
                      options={finalOptions}
                      value={selectedOption?.id}
                      onChange={(value) => {
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [addOn.title]: value,
                        }));
                      }}
                      label={t('SELECT_ADDONS_CHARGS')}
                      showPrice
                    />

                    {/* Pass billing & coupons */}
                    <PaymentBillingAddress
                      AddOn={{
                        title: addOn.title,
                        description: addOn.description,
                        options: [selectedOption],
                      }}
                      itemType={itemType}
                      handleNewAddonAdd={handleNewAddonAdd}
                      allCoupons={allCoupons}
                      isTenant={isTenant}
                    />
                  </CardContent>
                </Card>
              </m.div>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};
