import { z } from 'zod';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import React, { useRef, useMemo, useState, useCallback } from 'react';

import {
  Box,
  Grid,
  Paper,
  Button,
  Divider,
  useTheme,
  Typography,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';
import { uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { Form, Field } from 'src/components/hook-form';

import CardTemplateForm from './card-template-form';
import CardTemplateCarousel from './card-template-carousel';
import { useCreateLineTemplateMutation } from '../../slice/linetemplateapi';

// ==================== CAROUSEL TYPES ====================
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
  publicImageUrl: string;
}

interface Props {
  channelId: string;
}

export default function CarouselFormComponent({ channelId }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const { t } = useTranslate('translation');

  // ==================== CAROUSEL VALIDATION SCHEMA ====================
  const cardSchema = z.object({
    id: z.number(),
    tagEnabled: z.boolean(),
    tag: z.string().max(12, t('TAG_MUST_BE_12_CHARS_OR_LESS')).optional(),
    color: z.string(),
    imageCount: z.number().min(1).max(4),
    images: z.array(z.string()),
    header: z
      .string()
      .min(1, t('HEADER_IS_REQUIRED'))
      .max(20, t('HEADER_MUST_BE_20_CHARS_OR_LESS')),
    descriptionEnabled: z.boolean(),
    description: z.string().max(60, t('DESCRIPTION_MUST_BE_60_CHARS_OR_LESS')).optional(),
    priceEnabled: z.boolean(),
    priceLabel: z.string(),
    priceValue: z.string().optional(),
    action1Enabled: z.boolean(),
    action1Label: z.string().max(20, t('ACTION_1_LABEL_MUST_BE_20_CHARS_OR_LESS')).optional(),
    action1Type: z.enum(['Text', 'URL']),
    action1Url: z.string().optional(),
    action1Message: z.string().optional(),
    action2Enabled: z.boolean(),
    action2Label: z.string().max(20, t('ACTION_2_LABEL_MUST_BE_20_CHARS_OR_LESS')).optional(),
    action2Type: z.enum(['Text', 'URL']),
    action2Url: z.string().optional(),
    action2Message: z.string().optional(),
    publicImageUrl: z.string().optional(),
  });

  // Carousel states
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [combinedImages, setCombinedImages] = useState<Record<number, string>>({});
  const carouselRef = useRef<HTMLDivElement>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();
  const [createTemplate, { isLoading: isCreating }] = useCreateLineTemplateMutation();

  // ==================== CAROUSEL FUNCTIONS ====================
  const carouselDefaultValues = useMemo(
    () => ({
      itemName: '',
      cards: [
        {
          id: Date.now(),
          tagEnabled: true,
          tag: '',
          color: theme.palette.primary.main,
          imageCount: 1,
          images: ['A'],
          header: '',
          descriptionEnabled: true,
          description: '',
          priceEnabled: true,
          priceLabel: 'None',
          priceValue: '',
          action1Enabled: true,
          action1Label: '',
          action1Type: 'Text' as 'Text' | 'URL',
          action1Url: '',
          action1Message: '',
          action2Enabled: true,
          action2Label: '',
          action2Type: 'Text' as 'Text' | 'URL',
          action2Url: '',
          action2Message: '',
          publicImageUrl: '',
        },
      ],
    }),
    []
  );

  // Carousel form methods
  const carouselMethods = useForm({
    resolver: zodResolver(
      z
        .object({
          itemName: z
            .string()
            .min(1, t('ITEM_NAME_REQUIRED'))
            .max(100, t('ITEM_NAME_MUST_NOT_EXCEED_100_CHARS'))
            .refine((val) => val.trim().length > 0, {
              message: t('ITEM_NAME_CANNOT_BE_EMPTY'),
            }),
          cards: z.array(cardSchema).min(1, t('AT_LEAST_ONE_CARD_REQUIRED')),
        })
        .superRefine((data, ctx) => {
          // Validate each card
          data.cards.forEach((card, cardIndex) => {
            // Validate images
            const hasValidImages = card.images.some(
              (img) => img.startsWith('data:image') || img.startsWith('http')
            );

            if (!hasValidImages && card.imageCount > 0) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['cards', cardIndex, 'images'],
                message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_PLEASE_UPLOAD_AT_LEAST_ONE_IMAGE')}`,
              });
            }

            // Action 1 validation
            if (card.action1Enabled && card.action1Label) {
              if (card.action1Type === 'Text') {
                if (!card.action1Message || card.action1Message.trim().length === 0) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action1Message'],
                    message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_MESSAGE_REQUIRED_FOR_TEXT_ACTION')}`,
                  });
                } else if (card.action1Message.length > 300) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action1Message'],
                    message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_MESSAGE_MUST_BE_300_CHARS_OR_LESS')}`,
                  });
                }
              } else if (card.action1Type === 'URL') {
                if (!card.action1Url || card.action1Url.trim().length === 0) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action1Url'],
                    message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_URL_REQUIRED_FOR_URL_ACTION')}`,
                  });
                } else {
                  try {
                    new URL(card.action1Url);
                    if (card.action1Url.length > 1000) {
                      ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ['cards', cardIndex, 'action1Url'],
                        message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_URL_MUST_BE_1000_CHARS_OR_LESS')}`,
                      });
                    }
                  } catch {
                    ctx.addIssue({
                      code: z.ZodIssueCode.custom,
                      path: ['cards', cardIndex, 'action1Url'],
                      message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_PLEASE_ENTER_VALID_URL')}`,
                    });
                  }
                }
              }
            }

            // Action 2 validation
            if (card.action2Enabled && card.action2Label) {
              if (card.action2Type === 'Text') {
                if (!card.action2Message || card.action2Message.trim().length === 0) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action2Message'],
                    message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_MESSAGE_REQUIRED_FOR_TEXT_ACTION')}`,
                  });
                } else if (card.action2Message.length > 300) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action2Message'],
                    message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_MESSAGE_MUST_BE_300_CHARS_OR_LESS')}`,
                  });
                }
              } else if (card.action2Type === 'URL') {
                if (!card.action2Url || card.action2Url.trim().length === 0) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action2Url'],
                    message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_URL_REQUIRED_FOR_URL_ACTION')}`,
                  });
                } else {
                  try {
                    new URL(card.action2Url);
                    if (card.action2Url.length > 1000) {
                      ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ['cards', cardIndex, 'action2Url'],
                        message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_URL_MUST_BE_1000_CHARS_OR_LESS')}`,
                      });
                    }
                  } catch {
                    ctx.addIssue({
                      code: z.ZodIssueCode.custom,
                      path: ['cards', cardIndex, 'action2Url'],
                      message: `${t('CARDS')} ${cardIndex + 1}: ${t('CARD_PLEASE_ENTER_VALID_URL')}`,
                    });
                  }
                }
              }
            }
          });
        })
    ),
    defaultValues: carouselDefaultValues,
    mode: 'onChange',
  });

  const {
    control: carouselControl,
    watch: carouselWatch,
    setValue: carouselSetValue,
    handleSubmit: carouselHandleSubmit,
    formState: { errors: carouselErrors, isValid: isCarouselValid, isSubmitted, touchedFields },
  } = carouselMethods;

  const carouselFields = useFieldArray({
    control: carouselControl,
    name: 'cards',
  });

  const carouselCards = carouselWatch('cards');
  const currentCarouselCard = carouselCards[currentCardIndex];

  // ==================== CAROUSEL HELPER FUNCTIONS ====================
  const updateCard = useCallback(
    (cardIndex: number, field: keyof CardData, value: any) => {
      carouselSetValue(`cards.${cardIndex}.${field}`, value, {
        shouldValidate: true,
        shouldTouch: true,
      });
    },
    [carouselSetValue]
  );

  const updateCardImages = useCallback(
    (cardIndex: number, newImages: string[]) => {
      updateCard(cardIndex, 'images', newImages);
    },
    [updateCard]
  );

  const hasThumbnailDataUrl = useCallback(
    (card: CardData): boolean =>
      (card.imageCount > 1 && !!combinedImages[card.id]) ||
      (card.imageCount === 1 && card.images[0]?.startsWith('data:image')),
    [combinedImages]
  );

  const uploadThumbnail = useCallback(
    async (cardId: number): Promise<string | null> => {
      const card: any = carouselCards.find((c) => c.id === cardId);
      if (!card || card.publicImageUrl || !hasThumbnailDataUrl(card)) {
        return null;
      }

      let thumbnailDataUrl: string | null = null;
      if (card.imageCount > 1 && combinedImages[card.id]) {
        thumbnailDataUrl = combinedImages[card.id];
      } else if (card.imageCount === 1 && card.images[0]?.startsWith('data:image')) {
        thumbnailDataUrl = card.images[0];
      }

      if (!thumbnailDataUrl) return null;

      try {
        const response = await fetch(thumbnailDataUrl);
        const blob = await response.blob();
        const extension = blob.type.split('/')[1] || 'png';
        const fileName =
          card.imageCount > 1
            ? `combined-card-${cardId}-thumbnail.${extension}`
            : `single-card-${cardId}-thumbnail.${extension}`;
        const file = new File([blob], fileName, { type: blob.type });

        const {
          url: signedUrl,
          mimeType,
          publicUrl,
        } = await putPresignedMediaUrl({
          fileName: file.name,
          fileType: file.type,
          isPublic: true,
        }).unwrap();

        await uploadFileToGCS(file, signedUrl, mimeType);

        const cardIndex = carouselCards.findIndex((c) => c.id === cardId);
        updateCard(cardIndex, 'publicImageUrl', publicUrl);

        if (card.imageCount > 1) {
          setCombinedImages((prev) => ({ ...prev, [cardId]: publicUrl }));
        } else {
          updateCardImages(cardIndex, [publicUrl, ...card.images.slice(1)]);
        }

        return publicUrl;
      } catch (error) {
        console.error('Upload error:', error);
        toast.error(t('FAILED_TO_UPLOAD_THUMBNAIL'));
        return null;
      }
    },
    [
      carouselCards,
      combinedImages,
      hasThumbnailDataUrl,
      putPresignedMediaUrl,
      updateCard,
      updateCardImages,
    ]
  );

  const generateForCard = useCallback(async (id: number, images: string[], count: number) => {
    if (count <= 0) return;

    const allUploaded = images.every((img) => img.startsWith('data:image'));
    if (!allUploaded) {
      setCombinedImages((prev) => {
        const { [id]: _, ...rest } = prev;
        return rest;
      });
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let colSize = 2;
    if (count === 3) colSize = 3;
    const rowSize = Math.ceil(count / colSize);
    const cellW = 300 / colSize;
    let canvasHeight = 200;
    let cellH = canvasHeight / rowSize;
    if (count === 4) {
      canvasHeight = 300;
      cellH = canvasHeight / rowSize;
    }

    canvas.width = 300;
    canvas.height = canvasHeight;

    const loadImage = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
        img.src = src;
      });

    try {
      const loadedImages = await Promise.all(images.map(loadImage));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      loadedImages.forEach((img, idx) => {
        const row = Math.floor(idx / colSize);
        const col = idx % colSize;
        ctx.drawImage(img, col * cellW, row * cellH, cellW, cellH);
      });

      const dataUrl = canvas.toDataURL('image/png');
      setCombinedImages((prev) => ({ ...prev, [id]: dataUrl }));
    } catch (error) {
      console.error('Error generating combined image:', error);
    }
  }, []);

  const updateCurrentCard = useCallback(
    (field: keyof CardData, value: any) => {
      updateCard(currentCardIndex, field, value);
    },
    [currentCardIndex, updateCard]
  );

  const handleCarouselTypeChange = useCallback(
    (isAction1: boolean) => (e: any) => {
      const value = e.target.value as 'Text' | 'URL';
      const typeField = isAction1 ? 'action1Type' : 'action2Type';
      const messageField = isAction1 ? 'action1Message' : 'action2Message';
      const urlField = isAction1 ? 'action1Url' : 'action2Url';

      updateCurrentCard(typeField, value);

      if (value === 'Text') {
        const label = isAction1
          ? currentCarouselCard.action1Label
          : currentCarouselCard.action2Label;
        updateCurrentCard(messageField, label || '');
        updateCurrentCard(urlField, '');
      } else if (value === 'URL') {
        updateCurrentCard(urlField, '');
        updateCurrentCard(messageField, '');
      }
    },
    [currentCarouselCard, updateCurrentCard]
  );

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = isMobile ? 300 : 280;
      const newIndex =
        direction === 'left'
          ? Math.max(0, currentCardIndex - 1)
          : Math.min(carouselCards.length - 1, currentCardIndex + 1);

      setCurrentCardIndex(newIndex);

      carouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleAddCard = () => {
    const newCard: CardData = {
      id: Date.now(),
      tagEnabled: true,
      tag: '',
      color: '#6b9eba',
      imageCount: 1,
      images: ['A'],
      header: '',
      descriptionEnabled: true,
      description: '',
      priceEnabled: true,
      priceLabel: 'None',
      priceValue: '',
      action1Enabled: true,
      action1Label: '',
      action1Type: 'Text',
      action1Url: '',
      action1Message: '',
      action2Enabled: true,
      action2Label: '',
      action2Type: 'Text',
      action2Url: '',
      action2Message: '',
      publicImageUrl: '',
    };

    carouselFields.append(newCard);

    setCurrentCardIndex(carouselCards.length);

    setTimeout(() => {
      if (carouselRef.current) {
        carouselRef.current.scrollLeft = carouselRef.current.scrollWidth;
      }
    }, 100);
  };

  const handleDeleteCard = () => {
    if (carouselCards.length === 1) {
      toast.error(t('CANNOT_DELETE_LAST_CARD'));
      return;
    }
    carouselFields.remove(currentCardIndex);
    setCurrentCardIndex((prev) => Math.max(0, prev - 1));
  };

  const resetActionValues = useCallback(
    (cardIndex: number) => {
      updateCard(cardIndex, 'action1Label', '');
      updateCard(cardIndex, 'action1Type', 'Text');
      updateCard(cardIndex, 'action1Message', '');
      updateCard(cardIndex, 'action1Url', '');
      updateCard(cardIndex, 'action2Label', '');
      updateCard(cardIndex, 'action2Type', 'Text');
      updateCard(cardIndex, 'action2Message', '');
      updateCard(cardIndex, 'action2Url', '');
    },
    [updateCard]
  );

  const handleCardChange = useCallback(
    (newIndex: number) => {
      if (newIndex !== currentCardIndex) {
        resetActionValues(newIndex);
        setCurrentCardIndex(newIndex);
      }
    },
    [currentCardIndex, resetActionValues]
  );

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      handleCardChange(currentCardIndex - 1);
    }
  };

  const handleNextCard = () => {
    if (currentCardIndex < carouselCards.length - 1) {
      handleCardChange(currentCardIndex + 1);
    }
  };

  const handleImageUpload = (index: number, file: File | null | undefined) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const newImages = [...currentCarouselCard.images];
        newImages[index] = result;
        updateCurrentCard('images', newImages);
        // Use setTimeout to ensure state updates are processed first
        setTimeout(() => {
          generateForCard(currentCarouselCard.id, newImages, currentCarouselCard.imageCount);
        }, 100);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = (imgIndex: number) => {
    const newImages = [...currentCarouselCard.images];
    newImages[imgIndex] = String.fromCharCode(65 + imgIndex);
    updateCurrentCard('images', newImages);
    // Use setTimeout to ensure state updates are processed first
    setTimeout(() => {
      generateForCard(currentCarouselCard.id, newImages, currentCarouselCard.imageCount);
    }, 100);
  };

  const handleManualUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const emptyIndex = currentCarouselCard.images.findIndex(
        (img: string) => !img.startsWith('data:image') && !img.startsWith('http')
      );

      if (emptyIndex !== -1) {
        const newImages = [...currentCarouselCard.images];
        newImages[emptyIndex] = result;
        updateCurrentCard('images', newImages);
        // Use setTimeout to ensure state updates are processed first
        setTimeout(() => {
          generateForCard(currentCarouselCard.id, newImages, currentCarouselCard.imageCount);
        }, 100);
      } else {
        toast.error(t('ALL_IMAGE_SLOTS_FULL'));
      }
    };
    reader.readAsDataURL(file);
  };

  const onCarouselSubmit = carouselHandleSubmit(async (formData) => {
    setIsProcessing(true);

    try {
      if (!channelId) {
        toast.error(t('PLEASE_SELECT_CHANNEL'));
        setIsProcessing(false);
        return;
      }

      // 1. Generate missing combined images
      await Promise.all(
        formData.cards
          .filter(
            (card) =>
              card.imageCount > 1 &&
              !combinedImages[card.id] &&
              card.images.every((img) => img.startsWith('data:image'))
          )
          .map((card) => generateForCard(card.id, card.images, card.imageCount))
      );

      // 2. Upload thumbnails
      const cardsNeedingUpload = formData.cards.filter(
        (card) => !card?.publicImageUrl && hasThumbnailDataUrl(card)
      );

      const uploadResults = await Promise.all(
        cardsNeedingUpload.map((card) => uploadThumbnail(card.id))
      );

      const successfulUploads = uploadResults.filter(Boolean).length;

      // 3. Prepare final JSON
      const altText = formData.itemName.trim() || t('PRODUCT_RECOMMENDATIONS');
      const templateName = formData.itemName.trim() || t('DEFAULT_TEMPLATE_NAME');

      const columns = formData.cards.map((card, index) => {
        let text = card.descriptionEnabled && card.description ? card.description.trim() : '';

        if (card.priceEnabled && card.priceValue) {
          if (text) text += '\n';
          text += `¥${card.priceValue}`;
        }
        if (!text) text = ' ';

        const column: any = {
          thumbnailImageUrl: uploadResults[index] || '',
          imageBackgroundColor: '#FFFFFF',
          title: card.header || t('UNTITLED'),
          text,
          actions: [],
        };

        if (card.action1Enabled && card.action1Label) {
          column.actions.push(
            card.action1Type === 'Text'
              ? {
                  type: 'message',
                  label: card.action1Label,
                  text: card.action1Message || card.action1Label,
                }
              : { type: 'uri', label: card.action1Label, uri: card.action1Url }
          );
        }

        if (card.action2Enabled && card.action2Label) {
          column.actions.push(
            card.action2Type === 'Text'
              ? {
                  type: 'message',
                  label: card.action2Label,
                  text: card.action2Message || card.action2Label,
                }
              : { type: 'uri', label: card.action2Label, uri: card.action2Url }
          );
        }

        if (column.actions.length === 0) {
          column.actions.push({
            type: 'uri',
            label: t('VIEW_DETAIL'),
            uri: 'https://developer.line.biz/',
          });
        }

        return column;
      });

      const finalJson = {
        channelId,
        channelType: 'LINE',
        parameterFormat: 'NAMED',
        language: 'en',
        status: 'ACTIVE',
        subCategory: 'carousel',
        category: 'TEMPLATE',
        components: {
          type: 'template',
          altText,
          template: {
            type: 'carousel',
            columns,
            imageAspectRatio: 'rectangle',
            imageSize: 'cover',
          },
        },
        extraData: '{}',
        name: templateName,
      };

      // 4. Save to API
      await createTemplate(finalJson).unwrap();

      // 5. Success
      toast.success(
        `${t('TEMPLATE_SAVED_SUCCESSFULLY')} ${t('CARDS')}: ${formData.cards.length}${
          successfulUploads > 0 ? `, ${t('UPLOADED')}: ${successfulUploads}` : ''
        }`
      );

      setIsProcessing(false);
      navigate(paths.setting.lineTemplate.root);
    } catch (error) {
      setIsProcessing(false);
      console.error('Save failed:', error);
      toast.error(
        t('FAILED_TO_SAVE_TEMPLATE') +
          ': ' +
          (error instanceof Error ? error.message : t('UNKNOWN_ERROR'))
      );
    }
  });

  const handleDuplicate = () => {
    const newCard = {
      ...currentCarouselCard,
      id: Date.now(),
    };
    carouselFields.insert(currentCardIndex + 1, newCard);
    setCurrentCardIndex(currentCardIndex + 1);
  };

  return (
    <Form methods={carouselMethods} onSubmit={onCarouselSubmit}>
      <Box sx={{ mb: 3 }}>
        <Typography variant={isMobile ? 'subtitle1' : 'h6'} sx={{ fontWeight: 600, mb: 3 }}>
          {t('CARD_SETTINGS')}
        </Typography>

        <Paper sx={{ p: isMobile ? 2 : 3, mb: 3, boxShadow: theme.shadows[1] }}>
          <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2, mb: 2 }}>
            <Typography sx={{ width: isMobile ? '100%' : '160px', pt: isMobile ? 0 : 1.5 }}>
              {t('TEMPLATE_NAME')}
            </Typography>

            <Box sx={{ flex: 1 }}>
              <Field.Text
                name="itemName"
                placeholder={t('TEMPLATE_NAME')}
                inputProps={{ maxLength: 100 }}
                sx={{ width: '100%' }}
              />

              <Typography variant="caption" color="text.secondary">
                {carouselWatch('itemName')?.length || 0}/100
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Navigation buttons */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2, overflowX: 'auto' }}>
          {carouselFields.fields.map((field: any, index: number) => (
            <Button
              key={field.id}
              variant={index === currentCardIndex ? 'contained' : 'outlined'}
              onClick={() => handleCardChange(index)}
            >
              {index + 1}
            </Button>
          ))}
          <Button variant="outlined" onClick={handleAddCard}>
            {t('ADD_CARD')}
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <CardTemplateCarousel
            cards={carouselCards}
            currentCardIndex={currentCardIndex}
            setCurrentCardIndex={handleCardChange}
            isMobile={isMobile}
            carouselRef={carouselRef}
            scrollCarousel={scrollCarousel}
            handleDuplicate={handleDuplicate}
            handlePrevCard={handlePrevCard}
            handleNextCard={handleNextCard}
            handleDeleteCard={handleDeleteCard}
          />
        </Grid>

        <Grid item xs={12} md={7}>
          <CardTemplateForm
            itemName={carouselWatch('itemName')}
            setItemName={(value: any) => carouselSetValue('itemName', value)}
            currentCard={currentCarouselCard}
            currentCardIndex={currentCardIndex}
            isMobile={isMobile}
            errors={carouselErrors.cards?.[currentCardIndex] || {}}
            setErrors={() => {}}
            updateCurrentCard={updateCurrentCard}
            handleImageUpload={handleImageUpload}
            handleImageRemove={handleImageRemove}
            currentCombined={combinedImages[currentCarouselCard?.id] || ''}
            handleManualUpload={handleManualUpload}
            currentCardPublicImageUrl={currentCarouselCard?.publicImageUrl || ''}
            generateForCard={generateForCard}
            handleTypeChange={handleCarouselTypeChange}
            touched={touchedFields.cards?.[currentCardIndex]}
            isSubmitted={isSubmitted}
          />
        </Grid>
      </Grid>

      <Divider sx={{ borderColor: 'divider', my: 1.5 }} />

      {/* Submit Button */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, py: 1 }}>
        <Button variant="outlined" onClick={() => navigate(paths.setting.lineTemplate.root)}>
          {t('PREVIOUS')}
        </Button>
        <Button
          type="submit"
          disabled={isProcessing || isCreating || !isCarouselValid}
          variant="contained"
          sx={{
            display: 'flex',
            gap: 1,
            alignItems: 'center',
          }}
        >
          {(isProcessing || isCreating) && (
            <CircularProgress size={20} sx={{ color: 'primary.contrastText' }} />
          )}
          {isProcessing || isCreating ? t('PROCESSING') : t('GENERATE_TEMPLATE')}
        </Button>
      </Box>
    </Form>
  );
}
