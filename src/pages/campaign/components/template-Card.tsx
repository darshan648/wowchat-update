import styles from './TemplateCard.module.css';

import React from 'react';
import { varAlpha } from 'minimal-shared/utils';

import { Box, useTheme, Typography } from '@mui/material';

import { Label } from 'src/components/label';
import { Image } from 'src/components/image';

interface TemplateCardProps {
  id: string;
  status: string;
  title: string;
  message: string;
  additionalInfo: string;
  timestamp: string;
  mediatype: string;
}

type Props = {
  template: TemplateCardProps;
  handleCardClick: (id: string) => void;
  selectedTemplate?: string;
};

export function TemplateCard({ template, handleCardClick, selectedTemplate }: Props) {
  const theme = useTheme();
  return (
    <Box
      className={styles.cardContainer}
      onClick={() => handleCardClick(template.id)}
      sx={{
        border: selectedTemplate === template.id ? '1px solid #00A76F' : 'none',
        backgroundColor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
        ...theme.applyStyles('dark', {
          backgroundColor: varAlpha(theme.vars.palette.grey['500Channel'], 0.16),
        }),
      }}
    >
      <Label variant="soft" color="info">
        {template.status}
      </Label>

      <Typography className={styles.title} variant="h5">
        {template.title}
      </Typography>

      <Box
        className={styles.messageBox}
        sx={{
          boxShadow: theme.vars.customShadows.z1,
          backgroundColor: theme.vars.palette.common.white,
          transition: theme.transitions.create(['box-shadow']),
          ...theme.applyStyles('dark', {
            backgroundColor: theme.vars.palette.grey[700],
          }),
        }}
      >
        <Typography className={styles.messageText} sx={{ ...theme.typography.subtitle2 }}>
          {template.message.split('\n').map((line: string, index: number) => (
            <React.Fragment key={index}>
              {line}
              <br />
            </React.Fragment>
          ))}
        </Typography>
        <Typography className={styles.messageText}>{template.additionalInfo}</Typography>

        <Box className={styles.spacing}>
          {template.mediatype === 'image' && (
            <Box
              className={styles.imagesBox}
              sx={{
                backgroundColor: theme.vars.palette.grey[300],
                ...theme.applyStyles('dark', {
                  backgroundColor: theme.vars.palette.grey[500],
                }),
              }}
            >
              <Image
                src="https://assets.minimals.cc/public/assets/images/mock/travel/travel-2.webp"
                sx={{
                  maxWidth: '74px',
                  width: '74px',
                  height: '59px',
                }}
              />
            </Box>
          )}

          {template.mediatype === 'link' && (
            <Box>
              <Typography className={styles.linkText}>Shop now: now:</Typography>
              <Typography className={styles.linktitle}>
                cookie.recartsms.com/shortlink
                {/* <Link variant="subtitle2" color="inherit" className={styles.linktitle} /> */}
              </Typography>
            </Box>
          )}
          {template.mediatype === 'media' && (
            <Box
              className={styles.imagesBox}
              sx={{
                backgroundColor: theme.vars.palette.grey[300],
                ...theme.applyStyles('dark', {
                  backgroundColor: theme.vars.palette.grey[500],
                }),
              }}
            >
              <Image
                src="https://assets.minimals.cc/public/assets/icons/files/ic-word.svg"
                sx={{
                  maxWidth: '50px',
                  width: '50px',
                  height: '59px',
                }}
              />
            </Box>
          )}
        </Box>
        <Box className={styles.footer}>
          <Typography noWrap variant="caption" className={styles.timestamp}>
            {template.timestamp}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
