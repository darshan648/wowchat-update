import { useEffect } from 'react';
import { Icon } from '@iconify/react';

import {
  Box,
  Card,
  Grid,
  Chip,
  Zoom,
  Fade,
  Badge,
  Stack,
  alpha,
  Tooltip,
  useTheme,
  IconButton,
  Typography,
  CardContent,
} from '@mui/material';

import { useTranslate } from 'src/locales';

interface CardData {
  id: number;
  tagEnabled: boolean;
  tag: string;
  color: string;
  imageCount: number;
  images: string[];
  header: string;
  descriptionEnabled: boolean;
  description: string;
  priceEnabled: boolean;
  priceLabel: string;
  priceValue: string;
  action1Enabled: boolean;
  action1Label: string;
  action1Type: 'Text' | 'URL';
  action1Url: string;
  action1Message: string;
  action2Enabled: boolean;
  action2Label: string;
  action2Type: 'Text' | 'URL';
  action2Url: string;
  action2Message: string;
  publicImageUrl?: string;
}

interface CardCarouselProps {
  cards: CardData[];
  currentCardIndex: number;
  setCurrentCardIndex: (index: number) => void;
  isMobile: boolean;
  carouselRef: React.RefObject<HTMLDivElement>;
  scrollCarousel: (direction: 'left' | 'right') => void;
  handleDuplicate: () => void;
  handlePrevCard: () => void;
  handleNextCard: () => void;
  handleDeleteCard: () => void;
}

function CardTemplateCarousel({
  cards,
  currentCardIndex,
  setCurrentCardIndex,
  isMobile,
  carouselRef,
  scrollCarousel,
  handleDuplicate,
  handlePrevCard,
  handleNextCard,
  handleDeleteCard,
}: CardCarouselProps) {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  // Calculate card dimensions for responsive design
  const cardWidth = isMobile ? Math.min(320, window.innerWidth - 48) : 280;
  const cardHeight = isMobile ? 380 : 400;
  const imageHeight = isMobile ? 140 : 160;

  useEffect(() => {
    if (carouselRef.current && cards.length > 1) {
      const container = carouselRef.current;
      const spacing = 24; // gap={3} is 24px
      const cardWidthWithGap = cardWidth + spacing;
      const containerWidth = container.offsetWidth;

      const scrollLeft = currentCardIndex * cardWidthWithGap - containerWidth / 2 + cardWidth / 2;

      container.scrollTo({
        left: scrollLeft,
        behavior: 'smooth',
      });
    }
  }, [currentCardIndex, cardWidth, cards.length, carouselRef]);

  return (
    <Box
      sx={{
        position: 'relative',
        px: isMobile ? 2 : 0,
        py: isMobile ? 2 : 3,
        bgcolor: alpha(theme.palette.grey[500], 0.08),
        borderRadius: 2,
      }}
    >
      {/* Header with Card Counter */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 3, px: isMobile ? 0 : 2 }}
      >
        <Box>
          <Typography variant="h6" fontWeight={600}>
            {t('CARD_PREVIEW')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {cards.length} {t('CARDS').toLowerCase()}
            {cards.length !== 1 ? 's' : ''} • {t('CURRENTLY_EDITING_CARD')} {currentCardIndex + 1}
          </Typography>
        </Box>

        {/* Card Navigation Controls */}
        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title={t('DUPLICATE_CARD')}>
            <IconButton
              size="medium"
              onClick={handleDuplicate}
              sx={{
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',

                bgcolor: alpha(theme.palette.primary.main, 0.08),
                color: 'primary.main',
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.16),
                },
              }}
            >
              <Icon icon="mdi:content-duplicate" width={20} />
            </IconButton>
          </Tooltip>

          <Tooltip title={t('PREVIOUS_CARD')}>
            <span>
              <IconButton
                size="medium"
                onClick={handlePrevCard}
                disabled={currentCardIndex === 0}
                sx={{
                  width: 40,
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',

                  bgcolor: alpha(theme.palette.grey[700], 0.08),
                  '&:hover': {
                    bgcolor: alpha(theme.palette.grey[700], 0.16),
                  },
                  '&.Mui-disabled': {
                    opacity: 0.3,
                  },
                }}
              >
                <Icon icon="mdi:chevron-left" width={24} />
              </IconButton>
            </span>
          </Tooltip>

          <Badge
            badgeContent={`${currentCardIndex + 1}/${cards.length}`}
            color="primary"
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.75rem',
                height: 24,
                minWidth: 24,
                borderRadius: 12,
                top: '18px',
                right: '20px',
              },
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            />
          </Badge>

          <Tooltip title={t('NEXT_CARD')}>
            <span>
              <IconButton
                size="medium"
                onClick={handleNextCard}
                disabled={currentCardIndex === cards.length - 1}
                sx={{
                  width: 40,
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',

                  bgcolor: alpha(theme.palette.grey[700], 0.08),
                  '&:hover': {
                    bgcolor: alpha(theme.palette.grey[700], 0.16),
                  },
                  '&.Mui-disabled': {
                    opacity: 0.3,
                  },
                }}
              >
                <Icon icon="mdi:chevron-right" width={24} />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title={t('DELETE_CARD')}>
            <span>
              <IconButton
                size="medium"
                onClick={handleDeleteCard}
                disabled={cards.length === 1}
                sx={{
                  width: 40,
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',

                  bgcolor: alpha(theme.palette.error.main, 0.08),
                  color: 'error.main',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.error.main, 0.16),
                  },
                  '&.Mui-disabled': {
                    opacity: 0.3,
                    bgcolor: alpha(theme.palette.error.main, 0.04),
                  },
                }}
              >
                <Icon icon="mdi:delete-outline" width={20} />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Main Carousel Container */}
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        {/* Left Navigation Arrow */}
        {cards.length > 1 && (
          <Fade in={currentCardIndex > 0}>
            <IconButton
              onClick={() => scrollCarousel('left')}
              sx={{
                position: 'absolute',
                left: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 20,
                bgcolor: 'background.paper',
                boxShadow: 3,
                width: 48,
                height: 48,
                '&:hover': {
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                transition: 'all 0.2s ease',
                opacity: currentCardIndex === 0 ? 0 : 1,
                visibility: currentCardIndex === 0 ? 'hidden' : 'visible',
              }}
            >
              <Icon icon="mdi:chevron-left" width={28} />
            </IconButton>
          </Fade>
        )}

        {/* Carousel Cards */}
        <Box
          ref={carouselRef}
          sx={{
            display: 'flex',
            gap: 3,
            width: '100%',
            justifyContent: cards.length === 1 ? 'center' : 'flex-start',
            overflowX: 'auto',
            scrollBehavior: 'smooth',
            scrollSnapType: 'x mandatory',
            px: isMobile ? 0 : 8,
            py: 2,
            '&::-webkit-scrollbar': {
              display: 'none',
            },
            scrollbarWidth: 'none',
          }}
        >
          {cards.map((card, index) => (
            <Zoom
              in
              key={card.id}
              style={{
                transitionDelay: `${index * 100}ms`,
                transformOrigin: 'center center',
              }}
            >
              <Box
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setCurrentCardIndex(index);
                }}
                sx={{
                  flexShrink: 0,
                  width: cardWidth,
                  scrollSnapAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: index === currentCardIndex ? 'scale(1.02)' : 'scale(0.98)',
                  opacity: index === currentCardIndex ? 1 : 0.7,
                  '&:hover': {
                    transform: 'scale(1.01)',
                    opacity: 1,
                  },
                }}
              >
                {/* Active Card Indicator */}
                {index === currentCardIndex && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -8,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '80%',
                      height: 4,
                      bgcolor: 'primary.main',
                      borderRadius: '2px 2px 0 0',
                      zIndex: 10,
                    }}
                  />
                )}

                {/* Card Badge */}
                {index === currentCardIndex && (
                  <Chip
                    label={t('EDITING')}
                    size="small"
                    color="primary"
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      zIndex: 10,
                      fontWeight: 600,
                      boxShadow: 1,
                    }}
                  />
                )}

                <Card
                  sx={{
                    width: '100%',
                    height: cardHeight,
                    borderRadius: 3,
                    overflow: 'hidden',
                    border:
                      index === currentCardIndex
                        ? `2px solid ${theme.palette.primary.main}`
                        : `1px solid ${theme.palette.divider}`,
                    boxShadow:
                      index === currentCardIndex
                        ? `0 20px 40px ${alpha(theme.palette.primary.main, 0.15)}`
                        : '0 8px 24px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 12px 32px rgba(0,0,0,0.12)',
                    },
                  }}
                >
                  {/* Card Header - Image Section */}
                  <Box
                    sx={{
                      bgcolor: card.color || theme.palette.primary.main,
                      height: imageHeight,
                      position: 'relative',
                      overflow: 'hidden',
                      background: card.color
                        ? `linear-gradient(135deg, ${card.color} 0%, ${alpha(card.color, 0.8)} 100%)`
                        : `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                    }}
                  >
                    {/* Tag */}
                    {card.tagEnabled && card.tag && (
                      <Chip
                        label={card.tag}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          bgcolor: 'rgba(255,255,255,0.2)',
                          backdropFilter: 'blur(10px)',
                          color: 'white',
                          fontWeight: 500,
                          border: '1px solid rgba(255,255,255,0.3)',
                        }}
                      />
                    )}

                    {/* Image Grid */}
                    {card.imageCount > 1 ? (
                      <Grid
                        container
                        spacing={0.5}
                        sx={{
                          width: '100%',
                          height: '100%',
                          p: 2,
                        }}
                      >
                        {Array.from({ length: card.imageCount }).map((_, idx) => {
                          const getGridSize = () => {
                            if (card.imageCount === 1) return 12;
                            if (card.imageCount === 2) return 6;
                            if (card.imageCount === 3) return 4;
                            return 6; // for 4 images, 2x2 grid
                          };

                          return (
                            <Grid item xs={getGridSize()} key={`${card.id}-${idx}`}>
                              <Box
                                sx={{
                                  height: card.imageCount === 4 ? '60px' : '100%',
                                  minHeight: '50px',
                                  bgcolor: 'rgba(255,255,255,0.15)',
                                  borderRadius: 1.5,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  overflow: 'hidden',
                                  border: '1px solid rgba(255,255,255,0.2)',
                                }}
                              >
                                {card.images?.[idx]?.startsWith('data:image') ? (
                                  <img
                                    src={card.images[idx]}
                                    alt={`Image ${idx + 1}`}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover',
                                    }}
                                  />
                                ) : (
                                  <Typography
                                    sx={{
                                      fontSize: card.imageCount === 4 ? 16 : 32,
                                      fontWeight: 'bold',
                                      color: 'rgba(255,255,255,0.9)',
                                    }}
                                  >
                                    {card.images?.[idx] || String.fromCharCode(65 + idx)}
                                  </Typography>
                                )}
                              </Box>
                            </Grid>
                          );
                        })}
                      </Grid>
                    ) : (
                      <Box
                        sx={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          p: 2,
                        }}
                      >
                        {card.images?.[0]?.startsWith('data:image') ? (
                          <Box
                            sx={{
                              width: '100%',
                              height: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: 2,
                              overflow: 'hidden',
                              bgcolor: 'rgba(255,255,255,0.1)',
                              border: '1px solid rgba(255,255,255,0.2)',
                            }}
                          >
                            <img
                              src={card.images[0]}
                              alt="Card"
                              style={{
                                maxWidth: '100%',
                                maxHeight: '100%',
                                objectFit: 'contain',
                              }}
                            />
                          </Box>
                        ) : (
                          <Typography
                            sx={{
                              fontSize: 64,
                              fontWeight: 'bold',
                              color: 'rgba(255,255,255,0.9)',
                            }}
                          >
                            {card.images?.[0] || 'A'}
                          </Typography>
                        )}
                      </Box>
                    )}
                  </Box>

                  {/* Card Content */}
                  <CardContent
                    sx={{
                      p: 3,
                      height: cardHeight - imageHeight,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          mb: 1.5,
                          fontWeight: 700,
                          lineHeight: 1.3,
                          color: 'text.primary',
                        }}
                      >
                        {card.header || t('CARD_TITLE')}
                      </Typography>

                      {card.descriptionEnabled && card.description && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            mb: 2,
                            lineHeight: 1.5,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {card.description}
                        </Typography>
                      )}
                    </Box>

                    <Box>
                      {card.priceEnabled && card.priceValue && (
                        <Typography
                          variant="h5"
                          sx={{
                            mb: 2,
                            fontWeight: 800,
                            color: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                          }}
                        >
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontWeight: 400 }}
                          >
                            {card.priceLabel || ''}
                          </Typography>
                          ¥{card.priceValue}
                        </Typography>
                      )}

                      <Stack direction="row" spacing={2}>
                        {card.action1Enabled && card.action1Label && (
                          <Typography
                            variant="body2"
                            sx={{
                              color: 'primary.main',
                              fontWeight: 600,
                              cursor: 'pointer',
                              '&:hover': {
                                color: 'primary.dark',
                                textDecoration: 'underline',
                              },
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            <Icon icon="mdi:arrow-right" width={16} />
                            {card.action1Label}
                          </Typography>
                        )}

                        {card.action2Enabled && card.action2Label && (
                          <Typography
                            variant="body2"
                            sx={{
                              color: 'text.secondary',
                              fontWeight: 500,
                              cursor: 'pointer',
                              '&:hover': {
                                color: 'primary.main',
                                textDecoration: 'underline',
                              },
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            <Icon icon="mdi:link" width={16} />
                            {card.action2Label}
                          </Typography>
                        )}
                      </Stack>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            </Zoom>
          ))}
        </Box>

        {/* Right Navigation Arrow */}
        {cards.length > 1 && (
          <Fade in={currentCardIndex < cards.length - 1}>
            <IconButton
              onClick={() => scrollCarousel('right')}
              sx={{
                position: 'absolute',
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 20,
                bgcolor: 'background.paper',
                boxShadow: 3,
                width: 48,
                height: 48,
                '&:hover': {
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) scale(1.1)',
                },
                transition: 'all 0.2s ease',
                opacity: currentCardIndex === cards.length - 1 ? 0 : 1,
                visibility: currentCardIndex === cards.length - 1 ? 'hidden' : 'visible',
              }}
            >
              <Icon icon="mdi:chevron-right" width={28} />
            </IconButton>
          </Fade>
        )}
      </Box>

      {/* Card Indicator Dots */}
      {cards.length > 1 && (
        <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 3 }}>
          {cards.map((_, index) => (
            <Box
              key={index}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentCardIndex(index);
              }}
              sx={{
                width: index === currentCardIndex ? 24 : 8,
                height: 8,
                bgcolor: index === currentCardIndex ? 'primary.main' : 'action.disabled',
                borderRadius: 4,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                '&:hover': {
                  bgcolor: index === currentCardIndex ? 'primary.dark' : 'action.hover',
                },
              }}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default CardTemplateCarousel;
