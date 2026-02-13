import React, { useRef, useState, useEffect } from 'react';

import { Box, Card, Chip, Button, useTheme, Typography, CardContent } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from '../iconify';

interface MediaAction {
  text?: string;
  type: string;
  area?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  uri?: string;
  label?: string;
}

interface MediaTemplate {
  type: string;
  title?: string;
  actions?: MediaAction[];
  baseSize?: {
    width: number;
    height: number;
  };
  thumbnailImageUrl?: string;
  videoKey?: string;
  posterImageUrl?: string;
  linkUrl?: string;
  linkText?: string;
  buttonType?: string;
  videoWidth?: number;
  videoHeight?: number;
  videoDuration?: number;
  videoFileName?: string;
  videoThumbUrl?: string;
  text?: string;
  columns?: Array<{
    text: string;
    title: string;
    actions: MediaAction[];
    thumbnailImageUrl: string;
    imageBackgroundColor?: string;
  }>;
  imageSize?: string;
  imageAspectRatio?: string;
}

interface Components {
  type: string;
  altText: string;
  template: MediaTemplate;
}

interface Template {
  templateName: string;
  templateType: string;
  id: string;
  parameterFormat: string;
  language: string;
  status: string;
  subCategory: string;
  category: string;
  components: Components;
  meta: any;
  extraData: string;
  channelId: any;
  name: any;
  createdAt: string;
  updatedAt: string;
  channel: any;
  viewTemplate: string;
}

const LineTemplates: React.FC<{
  templates: Template;
  isMessage?: boolean;
}> = ({ templates, isMessage = false }) => {
  const theme = useTheme();
  const { t } = useTranslate('translation');
  const [hoveredArea, setHoveredArea] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Carousel-specific refs and state
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Check scroll position on mount and when columns change
  useEffect(() => {
    const checkScrollButtons = () => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setCanScrollLeft(scrollLeft > 5);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
      }
    };

    // Initial check with a slight delay to ensure DOM is ready
    const timer = setTimeout(checkScrollButtons, 100);

    // Add resize observer to handle window resizing
    const resizeObserver = new ResizeObserver(checkScrollButtons);
    if (scrollRef.current) {
      resizeObserver.observe(scrollRef.current);
    }

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
    };
  }, [templates?.components?.template?.columns]);

  const handleAreaClick = (action: MediaAction, index: number) => {
    if (videoRef.current && templates.components?.template?.videoKey) {
      videoRef.current.pause();
    }
  };

  const handleActionClick = (action: MediaAction) => {
    if (action.type === 'uri' && action.uri) {
      window.open(action.uri, '_blank');
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget;
    setCanScrollLeft(scrollLeft > 5);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
  };

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -280, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 280, behavior: 'smooth' });
    }
  };

  const renderVideoLayout = (template: MediaTemplate) => {
    const posterUrl = template.posterImageUrl || template.videoThumbUrl;
    return (
      <Box sx={{ mb: 2 }}>
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: 'auto',
            aspectRatio: `${template.videoWidth || 1200}/${template.videoHeight || 800}`,
          }}
        >
          <video
            ref={videoRef}
            src={template.videoKey}
            poster={posterUrl}
            controls
            autoPlay={false}
            muted={false}
            loop={false}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              borderRadius: 8,
              objectFit: 'cover',
              backgroundColor: 'black',
            }}
          />
          {template.actions?.map((action, index) => {
            if (!action.area) return null;
            const scale = (template.videoWidth || 1200) / (template.videoWidth || 1200);
            const scaledArea = {
              x: action.area.x * scale,
              y: action.area.y * scale,
              width: action.area.width * scale,
              height: action.area.height * scale,
            };
            return (
              <Box
                key={index}
                onClick={() => handleAreaClick(action, index)}
                onMouseEnter={() => setHoveredArea(index)}
                onMouseLeave={() => setHoveredArea(null)}
                sx={{
                  position: 'absolute',
                  left: scaledArea.x,
                  top: scaledArea.y,
                  width: scaledArea.width,
                  height: scaledArea.height,
                  cursor: 'pointer',
                  backgroundColor:
                    hoveredArea === index ? 'rgba(11, 147, 246, 0.3)' : 'rgba(11, 147, 246, 0.1)',
                  border: hoveredArea === index ? '2px solid #0b93f6' : '2px solid transparent',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 10,
                  color: 'white',
                }}
              >
                {hoveredArea === index && (
                  <Typography
                    variant="caption"
                    sx={{
                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: 1,
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      fontWeight: 500,
                      textAlign: 'center',
                      zIndex: 11,
                    }}
                  >
                    {action.text || action.label}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>
        {template.linkUrl && template.linkText && (
          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 2, py: 1.5, color: 'white' }}
            onClick={() =>
              handleActionClick({ type: 'uri', uri: template.linkUrl, label: template.linkText })
            }
          >
            {template.linkText}
          </Button>
        )}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mt: 1, fontSize: '0.75rem' }}
        >
          <Iconify icon="eva:info-outline" sx={{ mr: 0.5, fontSize: 14 }} />
          Video duration:{' '}
          {template.videoDuration
            ? `${Math.floor(template.videoDuration / 1000 / 60)}:${((template.videoDuration / 1000) % 60).toString().padStart(2, '0')}`
            : 'N/A'}
        </Typography>
      </Box>
    );
  };

  const renderImagemapLayout = (template: MediaTemplate, containerWidth: number = 400) => {
    const baseSize = template.baseSize || { width: 1040, height: 1040 };
    const scale = containerWidth / baseSize.width;
    const scaledHeight = baseSize.height * scale;
    return (
      <Box sx={{ mb: 2 }}>
        <Box sx={{ position: 'relative', width: '100%', height: scaledHeight }}>
          <img
            src={template.thumbnailImageUrl}
            alt={template.title || 'Image Map'}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              borderRadius: 8,
              objectFit: 'cover',
            }}
          />
          {template.actions?.map((action, index) => {
            if (!action.area) return null;
            const scaledArea = {
              x: action.area.x * scale,
              y: action.area.y * scale,
              width: action.area.width * scale,
              height: action.area.height * scale,
            };
            return (
              <Box
                key={index}
                onClick={() => handleAreaClick(action, index)}
                onMouseEnter={() => setHoveredArea(index)}
                onMouseLeave={() => setHoveredArea(null)}
                sx={{
                  position: 'absolute',
                  left: scaledArea.x,
                  top: scaledArea.y,
                  width: scaledArea.width,
                  height: scaledArea.height,
                  cursor: 'pointer',
                  backgroundColor:
                    hoveredArea === index ? 'rgba(11, 147, 246, 0.3)' : 'rgba(11, 147, 246, 0.1)',
                  border: hoveredArea === index ? '2px solid #0b93f6' : '2px solid transparent',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  '&:hover': {
                    backgroundColor: 'rgba(11, 147, 246, 0.3)',
                    border: '2px solid #0b93f6',
                  },
                  zIndex: 10,
                }}
              >
                {hoveredArea === index && (
                  <Typography
                    variant="caption"
                    sx={{
                      backgroundColor: 'rgba(0, 0, 0, 0.8)',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: 1,
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      fontWeight: 500,
                      textAlign: 'center',
                      zIndex: 11,
                    }}
                  >
                    {action.text || action.label}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>
        {template.text && (
          <Typography variant="body2" sx={{ mt: 1, textAlign: 'center', fontStyle: 'italic' }}>
            {template.text}
          </Typography>
        )}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mt: 1, fontSize: '0.75rem' }}
        >
          <Iconify icon="eva:info-outline" sx={{ mr: 0.5, fontSize: 14 }} />
          {t('HOVER_IMAGE_TO_SEE_CLICKABLE_AREAS')}
        </Typography>
      </Box>
    );
  };

  const renderCarouselLayout = (template: MediaTemplate) => {
    const columns = template.columns || [];

    return (
      <Box sx={{ position: 'relative' }}>
        <Box
          ref={scrollRef}
          onScroll={handleScroll}
          sx={{
            overflowX: 'auto',
            display: 'flex',
            gap: 2,
            scrollBehavior: 'smooth',
            justifyContent: columns.length === 1 ? 'center' : 'flex-start',
            width: '100%',
            scrollbarWidth: 'none', // Hide scrollbar for Firefox
            '&::-webkit-scrollbar': {
              display: 'none', // Hide scrollbar for Chrome, Safari, and Opera
            },
            py: 1, // Add padding for shadow
            px: 1,
          }}
        >
          {columns.map((column, colIndex) => (
            <Card
              key={colIndex}
              sx={{
                width: 280,
                minWidth: 280,
                flexShrink: 0,
                borderRadius: 2,
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 32px rgba(0,0,0,0.12)',
                },
              }}
            >
              {column.thumbnailImageUrl && (
                <Box
                  key={`${colIndex}-image`}
                  sx={{
                    width: '100%',
                    height: 160,
                    backgroundColor: 'grey.200',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={column.thumbnailImageUrl}
                    alt={column.title || 'Card image'}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: template.imageSize === 'contain' ? 'contain' : 'cover',
                      objectPosition: 'center',
                    }}
                  />
                </Box>
              )}
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 1, fontWeight: 700, fontSize: '1rem' }}>
                  {column.title}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mb: 2,
                    whiteSpace: 'pre-line',
                    fontSize: '0.875rem',
                    lineHeight: 1.5,
                  }}
                >
                  {column.text}
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {column.actions?.map((action, actionIndex) => (
                    <Button
                      key={actionIndex}
                      fullWidth
                      size="small"
                      variant="text"
                      onClick={() => handleActionClick(action)}
                      sx={{
                        textTransform: 'none',
                        justifyContent: 'center',
                        fontSize: '0.875rem',
                        py: 0.75,
                        fontWeight: 600,
                        height: 32,
                      }}
                    >
                      {action.label || action.text}
                    </Button>
                  ))}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Left Arrow Button */}
        {columns.length > 1 && (
          <Button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            sx={{
              position: 'absolute',
              left: -16,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              minWidth: 'auto',
              width: 40,
              height: 40,
              borderRadius: '50%',
              boxShadow: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              opacity: canScrollLeft ? 1 : 0,
              visibility: canScrollLeft ? 'visible' : 'hidden',
              transition: 'all 0.2s',
              '&:hover:not(:disabled)': {
                backgroundColor: 'rgba(255, 255, 255, 1)',
                boxShadow: 4,
              },
            }}
          >
            <Iconify icon="eva:arrow-ios-back-outline" width={24} />
          </Button>
        )}

        {/* Right Arrow Button */}
        {columns.length > 1 && (
          <Button
            onClick={scrollRight}
            disabled={!canScrollRight}
            sx={{
              position: 'absolute',
              right: -16,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              minWidth: 'auto',
              width: 40,
              height: 40,
              borderRadius: '50%',
              boxShadow: 3,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              opacity: canScrollRight ? 1 : 0,
              visibility: canScrollRight ? 'visible' : 'hidden',
              transition: 'all 0.2s',
              '&:hover:not(:disabled)': {
                backgroundColor: 'rgba(255, 255, 255, 1)',
                boxShadow: 4,
              },
            }}
          >
            <Iconify icon="eva:arrow-ios-forward-outline" width={24} />
          </Button>
        )}
      </Box>
    );
  };

  if (!templates) {
    return null;
  }

  const componentType = templates.components.type;
  const template = templates.components.template;
  const hasMedia = template.thumbnailImageUrl || template.videoKey || template.columns;
  const isVideo = componentType === 'video';
  const isImagemap = componentType === 'imagemap';
  const isCarousel = componentType === 'carousel' || componentType === 'template';

  // 当 isMessage=true 时，只显示预览内容 (Clean view for message list)
  if (isMessage) {
    return (
      <Box
        sx={{
          width: '100%',
          overflow: 'hidden',
        }}
      >
        {isCarousel && renderCarouselLayout(template)}
        {!isCarousel && (
          <Card
            sx={{
              boxShadow: 'none !important',
              bgcolor: 'transparent',
            }}
          >
            {hasMedia && (
              <>
                {isVideo && renderVideoLayout(template)}
                {isImagemap && renderImagemapLayout(template)}
              </>
            )}
          </Card>
        )}
      </Box>
    );
  }

  // 当 isMessage=false 时，显示完整的管理员视图 (Detail view with background)
  return (
    <Box
      sx={{
        overflowY: 'auto',
        width: 'inherit',
        height: 'auto',
        maxHeight: '100%',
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
      <Card
        sx={{
          boxShadow: 'none !important',
          color: theme.vars.palette.common.blackChannel,
          mb: 2,
        }}
      >
        <CardContent sx={{ padding: 1 }}>
          {/* Template Header */}
          <Box sx={{ mb: 2 }}>
            {(templates.templateName || templates.name) && (
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  mb: 1,
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                }}
              >
                {templates.templateName || templates.name}
              </Typography>
            )}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              <Chip
                label={t(templates.status)}
                size="small"
                color={templates.status === 'ACTIVE' ? 'success' : 'default'}
                sx={{ fontSize: '0.75rem' }}
              />
              <Chip
                label={t(templates.category)}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.75rem' }}
              />
              <Chip
                label={templates.templateType}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.75rem' }}
              />
            </Box>
          </Box>
          {/* Alt Text */}
          {templates.components?.altText && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
                fontStyle: 'italic',
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
              }}
            >
              <strong>{t('ALT_TEXT')} :</strong> {templates.components.altText}
            </Typography>
          )}

          {/* Media Layout based on type with Background Wrapper */}
          <Box
            sx={{
              position: 'relative',

              borderRadius: 2,
            }}
          >
            {hasMedia && (
              <>
                {isVideo && renderVideoLayout(template)}
                {isImagemap && renderImagemapLayout(template)}
                {isCarousel && renderCarouselLayout(template)}
              </>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LineTemplates;
