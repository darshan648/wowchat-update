import React from 'react';

import { Box, Card, Button, useTheme, CardMedia, Typography, CardContent } from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';

import { SafeHTML } from 'src/components/safe-html';

import { Iconify } from '../iconify';
import { Carousel, useCarousel, CarouselArrowFloatButtons } from '../carousel';

interface Component {
  type: string;
  text?: string;
  format?: string;
  example?: any;
  buttons?: { text: string; type: string; url?: string }[];
  components?: Component[];
  cards?: Component[];
}

interface Template {
  id: string;
  name: string;
  status: string;
  language: string;
  category: string;
  components: Component[];
  createdAt: string;
  updatedAt: string;
}

export const renderTextWithLinks = (text: string) => {
  const urlRegex = /https?:\/\/[^\s]+/g;
  const boldRegex = /\*([^*]+)\*/g;
  const italicRegex = /_([^_]+)_/g;

  let formattedText = text.replace(
    urlRegex,
    (match) => `<a href="${match}" target="_blank" rel="noopener noreferrer">${match}</a>`
  );
  formattedText = formattedText.replace(boldRegex, (_, content) => `<strong>${content}</strong>`);
  formattedText = formattedText.replace(italicRegex, (_, content) => `<em>${content}</em>`);

  return <SafeHTML html={formattedText} />;
};

export const replaceVariables = (text: string, variables: any) =>
  text.replace(/\{\{(\d+)\}\}/g, (_, key) => {
    const index = parseInt(key, 10);
    return variables?.[index - 1] !== undefined ? ` ${variables[index - 1]} ` : ` {{${key}}} `;
  });

const WhatsAppTemplates: React.FC<{
  templates: Template[];
  options?: any;
  isMessage?: boolean;
  selectedVariables?: any;
}> = ({ templates, options, isMessage = true, selectedVariables }) => {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  const carousel = useCarousel({
    ...options,
    slidesToShow: options?.slidesToShow ?? 1,
    slidesToScroll: options?.slidesToScroll ?? 1,
    slideSpacing: '10px',
  });

  return (
    <Box
      sx={{
        overflowY: 'auto',
        width: 'inherit',
        height: 'auto',
        maxHeight: '100%',
        borderRadius: 2,
        color: theme.vars.palette.common.blackChannel,
        '&::-webkit-scrollbar': {
          width: { xs: '4px', sm: '6px' },
        },
        '&::-webkit-scrollbar-track': {
          background: '#f1f1f1',
          borderRadius: '3px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: '#888',
          borderRadius: '3px',
          '&:hover': {
            background: '#555',
          },
        },
      }}
    >
      {templates?.map((template, index) => (
        <Card
          key={template?.id ?? index}
          sx={{
            background: isMessage ? 'inherit' : 'transparent',
            boxShadow: 'none !important',
            color: theme.vars.palette.common.blackChannel,
          }}
        >
          <CardContent sx={{ padding: isMessage ? 3 : 1 }}>
            {template?.components?.map((comp, idx) => (
              <Box key={idx} sx={{ mt: 1 }}>
                {/* HEADER */}
                {comp.type === 'HEADER' && comp.format === 'TEXT' && (
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 600,
                      mb: 1,
                      fontSize: { xs: '0.9rem', sm: '1rem' },
                      lineHeight: { xs: 1.3, sm: 1.5 },
                    }}
                  >
                    {renderTextWithLinks(replaceVariables(comp?.text ?? '', selectedVariables))}
                  </Typography>
                )}

                {comp.type === 'HEADER' &&
                  comp.format === 'IMAGE' &&
                  comp.example?.header_handle?.[0] && (
                    <CardMedia
                      component="img"
                      src={comp.example.header_handle[0]}
                      alt="Header"
                      sx={{
                        borderRadius: 2,
                        maxHeight: { xs: 150, sm: 200 },
                        width: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  )}

                {comp.type === 'HEADER' &&
                  comp.format === 'VIDEO' &&
                  comp.example?.header_handle?.[0] && (
                    <video
                      src={comp.example.header_handle[0]}
                      controls
                      style={{
                        borderRadius: 8,
                        width: '100%',
                        maxHeight: window.innerWidth < 600 ? 180 : 240,
                      }}
                    />
                  )}

                {comp.type === 'HEADER' &&
                  comp.format === 'DOCUMENT' &&
                  comp.example?.header_handle?.[0] && (
                    <a
                      href={comp.example.header_handle[0]}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-block',
                        marginTop: 8,
                        color: '#1a73e8',
                      }}
                    >
                      📄 Download Document
                    </a>
                  )}

                {/* BODY */}
                {comp.type === 'BODY' && comp.text && (
                  <Typography
                    variant="body1"
                    sx={{
                      whiteSpace: 'pre-line',
                      wordBreak: 'break-word',
                      mt: 0.5,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                      lineHeight: { xs: 1.4, sm: 1.5 },
                    }}
                  >
                    {renderTextWithLinks(replaceVariables(comp.text, selectedVariables))}
                  </Typography>
                )}

                {/* FOOTER */}
                {comp.type === 'FOOTER' && comp.text && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      mt: 1,
                      fontStyle: 'italic',
                      whiteSpace: 'pre-line',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    }}
                  >
                    {renderTextWithLinks(replaceVariables(comp.text, selectedVariables))}
                  </Typography>
                )}

                {/* BUTTONS */}
                {comp.type === 'BUTTONS' && comp.buttons && (
                  <Box
                    sx={{
                      mt: 2,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'stretch', // Make buttons take full width nicely
                      borderRadius: 1,
                      overflow: 'hidden',
                    }}
                  >
                    {comp.buttons.map((btn, bIdx) => {
                      let prefixIcon = '';
                      if (btn.type === 'QUICK_REPLY') prefixIcon = 'bxs-share';
                      else if (btn.type === 'COPY_CODE') prefixIcon = 'fluent-copy-16-filled';
                      else if (btn.url?.startsWith('http')) prefixIcon = 'bx-link-external';
                      else prefixIcon = '👉';

                      return (
                        <Button
                          key={bIdx}
                          fullWidth
                          size="medium"
                          sx={{
                            color: '#0b93f6',
                            background: 'transparent',
                            textTransform: 'none',
                            justifyContent: 'center',
                            fontWeight: 500,
                            px: { xs: 1, sm: 2 },
                            py: { xs: 1, sm: 1.2 },
                            borderTop: '1px solid #e0e0e0',
                            borderRadius: 0,
                            fontSize: { xs: '0.875rem', sm: '1rem' },
                            minHeight: { xs: '40px', sm: '48px' },
                            '&:hover': {
                              // backgroundColor: 'rgba(11, 147, 246, 0.08)',
                              transform: 'none',

                              background: 'transparent',
                              borderTop: '1px solid #e0e0e0', // Only from second button
                            },
                            '&:hover:not(:disabled)': {
                              // backgroundColor: 'rgba(11, 147, 246, 0.08)',
                              transform: 'none',

                              background: 'transparent',
                              borderTop: '1px solid #e0e0e0', // Only from second button
                            },
                          }}
                        >
                          <Iconify
                            icon={prefixIcon}
                            sx={{
                              mr: { xs: 0.5, sm: 1 },
                              fontSize: { xs: 16, sm: 18 },
                            }}
                          />
                          {replaceVariables(btn.text, selectedVariables)}
                        </Button>
                      );
                    })}
                  </Box>
                )}

                {/* CAROUSEL */}
                {comp.type === 'CAROUSEL' && comp.cards && (
                  <Box
                    sx={{
                      display: 'flex',
                      overflowX: 'auto',
                      gap: 2,
                      mt: 0.5,
                      p: 0.5,
                      position: 'relative',
                    }}
                  >
                    <Carousel
                      carousel={carousel}
                      sx={{
                        li: {
                          display: 'flex !important',
                          alignItems: 'center !important',
                          justifyContent: 'Left !important',
                        },
                      }}
                    >
                      {comp.cards.map((card, i) => (
                        <Card
                          key={i}
                          sx={{
                            minWidth: { xs: 200, sm: 250 },
                            maxWidth: { xs: 250, sm: 300 },
                            boxShadow: 1,
                            borderRadius: 2,
                            border: `1px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[600] : theme.palette.grey[100]}`,
                            m: { xs: 0.5, sm: 1 },
                          }}
                        >
                          {card.components?.map((c, j) => (
                            <CardContent key={j}>
                              {c.type === 'HEADER' &&
                                c.format === 'IMAGE' &&
                                c.example?.header_handle?.[0] && (
                                  <CardMedia
                                    component="img"
                                    src={c.example.header_handle[0]}
                                    alt="Carousel Image"
                                    sx={{ height: 140, borderRadius: 2 }}
                                  />
                                )}
                              {c.type === 'BODY' && c.text && (
                                <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                                  {replaceVariables(c.text, selectedVariables)}
                                </Typography>
                              )}
                              {c.type === 'BUTTONS' && c.buttons && (
                                <Box sx={{ mt: 1 }}>
                                  {c.buttons.map((btn, bIdx) => {
                                    let prefixIcon = '';
                                    if (btn.type === 'QUICK_REPLY') prefixIcon = 'bxs-share';
                                    else if (btn.type === 'COPY_CODE')
                                      prefixIcon = 'fluent-copy-16-filled';
                                    else if (btn.url?.startsWith('http'))
                                      prefixIcon = 'bx-link-external';
                                    else prefixIcon = '👉';

                                    return (
                                      <Button
                                        key={bIdx}
                                        fullWidth
                                        size="medium"
                                        sx={{
                                          color: '#0b93f6',
                                          textTransform: 'none',
                                          background: 'transparent',
                                          justifyContent: 'center',
                                          fontWeight: 500,
                                          px: 2,
                                          py: 1.2,
                                          borderTop: '1px solid #e0e0e0', // Only from second button
                                          borderRadius: 0,
                                          '&:hover': {
                                            // backgroundColor: 'rgba(11, 147, 246, 0.08)',
                                            transform: 'none',

                                            background: 'transparent',
                                            borderTop: '1px solid #e0e0e0', // Only from second button
                                          },
                                          '&:hover:not(:disabled)': {
                                            // backgroundColor: 'rgba(11, 147, 246, 0.08)',
                                            transform: 'none',
                                            background: 'transparent',
                                            borderTop: '1px solid #e0e0e0', // Only from second button
                                          },
                                        }}
                                      >
                                        <Iconify icon={prefixIcon} sx={{ mr: 1, fontSize: 18 }} />
                                        {replaceVariables(btn.text, selectedVariables)}
                                      </Button>
                                    );
                                  })}
                                </Box>
                              )}
                            </CardContent>
                          ))}
                        </Card>
                      ))}
                    </Carousel>
                    <CarouselArrowFloatButtons
                      {...carousel.arrows}
                      options={carousel.options}
                      sx={{
                        '&.minimal__carousel__arrow__prev': {
                          left: '20px',
                          padding: '5px',
                        },
                        '&.minimal__carousel__arrow__next': {
                          right: '20px',
                          padding: '5px',
                        },
                      }}
                    />
                  </Box>
                )}
              </Box>
            ))}

            {isMessage && (
              <Typography variant="caption" display="block" sx={{ mt: 2 }} color="text.secondary">
                <strong>{t('CREATED')}:</strong>{' '}
                {`${convertUTCToLocal(template?.createdAt)?.date} ${convertUTCToLocal(template?.createdAt)?.time}`}
              </Typography>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default WhatsAppTemplates;
