import type { SelectChangeEvent } from '@mui/material';

import { z } from 'zod';
import { toast } from 'sonner';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import React, { useRef, useMemo, useState, useCallback } from 'react';

import {
  Box,
  Grid,
  Paper,
  Alert,
  Button,
  useTheme,
  Typography,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { Form, Field } from 'src/components/hook-form';

import CardTemplateForm from './card-template-form';
import CardTemplateCarousel from './card-template-carousel';
import { useCreateLineTemplateMutation } from '../../slice/linetemplateapi';

// ==================== TYPES ====================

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

interface FormValues {
  itemName: string;
  cards: CardData[];
}

// ==================== VALIDATION SCHEMA ====================

const cardSchema = z.object({
  id: z.number(),
  tagEnabled: z.boolean(),
  tag: z.string().max(12, 'Tag must be 12 characters or less').optional(),
  color: z.string(),
  imageCount: z.number().min(1).max(4),
  images: z.array(z.string()),
  header: z.string().min(1, 'Header is required').max(20, 'Header must be 20 characters or less'),
  descriptionEnabled: z.boolean(),
  description: z.string().max(60, 'Description must be 60 characters or less').optional(),
  priceEnabled: z.boolean(),
  priceLabel: z.string(),
  priceValue: z.string().optional(),
  action1Enabled: z.boolean(),
  action1Label: z.string().max(20, 'Action 1 label must be 20 characters or less').optional(),
  action1Type: z.enum(['Text', 'URL']),
  action1Url: z.string().optional(),
  action1Message: z.string().optional(),
  action2Enabled: z.boolean(),
  action2Label: z.string().max(20, 'Action 2 label must be 20 characters or less').optional(),
  action2Type: z.enum(['Text', 'URL']),
  action2Url: z.string().optional(),
  action2Message: z.string().optional(),
  publicImageUrl: z.string().optional(),
});

const validationSchema = (t: any) =>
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
            message: `Card ${cardIndex + 1}: ${t('PLEASE_UPLOAD_AT_LEAST_ONE_IMAGE')}`,
          });
        }

        // Action 1 validation
        if (card.action1Enabled && card.action1Label) {
          if (card.action1Type === 'Text') {
            if (!card.action1Message || card.action1Message.trim().length === 0) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['cards', cardIndex, 'action1Message'],
                message: `Card ${cardIndex + 1}: Message is required for Text action`,
              });
            } else if (card.action1Message.length > 300) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['cards', cardIndex, 'action1Message'],
                message: `Card ${cardIndex + 1}: Message must be 300 characters or less`,
              });
            }
          } else if (card.action1Type === 'URL') {
            if (!card.action1Url || card.action1Url.trim().length === 0) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['cards', cardIndex, 'action1Url'],
                message: `Card ${cardIndex + 1}: URL is required for URL action`,
              });
            } else {
              try {
                new URL(card.action1Url);
                if (card.action1Url.length > 1000) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action1Url'],
                    message: `Card ${cardIndex + 1}: URL must be 1000 characters or less`,
                  });
                }
              } catch {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['cards', cardIndex, 'action1Url'],
                  message: `Card ${cardIndex + 1}: Please enter a valid URL`,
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
                message: `Card ${cardIndex + 1}: Message is required for Text action`,
              });
            } else if (card.action2Message.length > 300) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['cards', cardIndex, 'action2Message'],
                message: `Card ${cardIndex + 1}: Message must be 300 characters or less`,
              });
            }
          } else if (card.action2Type === 'URL') {
            if (!card.action2Url || card.action2Url.trim().length === 0) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['cards', cardIndex, 'action2Url'],
                message: `Card ${cardIndex + 1}: URL is required for URL action`,
              });
            } else {
              try {
                new URL(card.action2Url);
                if (card.action2Url.length > 1000) {
                  ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ['cards', cardIndex, 'action2Url'],
                    message: `Card ${cardIndex + 1}: URL must be 1000 characters or less`,
                  });
                }
              } catch {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['cards', cardIndex, 'action2Url'],
                  message: `Card ${cardIndex + 1}: Please enter a valid URL`,
                });
              }
            }
          }
        }
      });
    });

// ==================== COMPONENT ====================

export default function CardBuilder() {
  const { t } = useTranslate('translation');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [cardType, setCardType] = useState<string>('Products');
  const [combinedImages, setCombinedImages] = useState<Record<number, string>>({});
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const carouselRef = useRef<HTMLDivElement>(null);
  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();
  const [createContact, { isLoading: isCreating }] = useCreateLineTemplateMutation();

  // Default values
  const defaultValues = useMemo(
    () => ({
      itemName: '',
      cards: [
        {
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
          action1Type: 'Text' as const,
          action1Url: '',
          action1Message: '',
          action2Enabled: true,
          action2Label: '',
          action2Type: 'Text' as const,
          action2Url: '',
          action2Message: '',
        },
      ],
    }),
    []
  );

  // Initialize form
  const methods = useForm<FormValues>({
    resolver: zodResolver(validationSchema(t)),
    defaultValues,
    mode: 'onChange',
  });

  const {
    control,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = methods;
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'cards',
  });

  const cards = watch('cards');
  const currentCard = cards[currentCardIndex];

  // Helper functions
  const isValidUrl = useCallback((url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }, []);

  const updateCard = useCallback(
    (cardIndex: number, field: keyof CardData, value: any) => {
      const updatedCard = { ...cards[cardIndex], [field]: value };
      update(cardIndex, updatedCard);
    },
    [cards, update]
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
      const card: any = cards.find((c) => c.id === cardId);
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

        const cardIndex = cards.findIndex((c) => c.id === cardId);
        updateCard(cardIndex, 'publicImageUrl', publicUrl);

        if (card.imageCount > 1) {
          setCombinedImages((prev) => ({ ...prev, [cardId]: publicUrl }));
        } else {
          updateCardImages(cardIndex, [publicUrl, ...card.images.slice(1)]);
        }

        return publicUrl;
      } catch (error) {
        console.error('Upload error:', error);
        toast.error('Failed to upload thumbnail');
        return null;
      }
    },
    [cards, combinedImages, hasThumbnailDataUrl, putPresignedMediaUrl, updateCard, updateCardImages]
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

  const handleTypeChange = useCallback(
    (isAction1: boolean) => (e: SelectChangeEvent<'Text' | 'URL'>) => {
      const value = e.target.value as 'Text' | 'URL';
      const typeField = isAction1 ? 'action1Type' : 'action2Type';
      const messageField = isAction1 ? 'action1Message' : 'action2Message';
      const urlField = isAction1 ? 'action1Url' : 'action2Url';

      updateCurrentCard(typeField, value);

      if (value === 'Text') {
        const label = isAction1 ? currentCard.action1Label : currentCard.action2Label;
        updateCurrentCard(messageField, label || '');
        updateCurrentCard(urlField, '');
      } else if (value === 'URL') {
        updateCurrentCard(urlField, '');
        updateCurrentCard(messageField, '');
      }
    },
    [currentCard, updateCurrentCard]
  );

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = isMobile ? 300 : 280;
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
    };
    append(newCard);
    setCurrentCardIndex(cards.length);

    setTimeout(() => {
      if (carouselRef.current) {
        carouselRef.current.scrollLeft = carouselRef.current.scrollWidth;
      }
    }, 100);
  };

  const handleDeleteCard = () => {
    if (cards.length === 1) {
      toast.error('Cannot delete the last card');
      return;
    }
    remove(currentCardIndex);
    setCurrentCardIndex((prev) => Math.max(0, prev - 1));
  };

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
    }
  };

  const handleNextCard = () => {
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    }
  };

  const handleDuplicate = () => {
    const duplicatedCard: CardData = {
      ...cards[currentCardIndex],
      id: Date.now(),
    };

    const newCards = [...cards];
    newCards.splice(currentCardIndex + 1, 0, duplicatedCard);
    setValue('cards', newCards);
    setCurrentCardIndex(currentCardIndex + 1);
  };

  const onSubmit = handleSubmit(async (formData: FormValues) => {
    setIsProcessing(true);

    try {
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
        (card) => !card.publicImageUrl && hasThumbnailDataUrl(card)
      );

      const uploadResults = await Promise.all(
        cardsNeedingUpload.map((card) => uploadThumbnail(card.id))
      );

      const successfulUploads = uploadResults.filter(Boolean).length;
      const failedUploads = cardsNeedingUpload.length - successfulUploads;

      // 3. Prepare final JSON
      const altText = formData.itemName.trim() || 'Product recommendations';
      const templateName = formData.itemName.trim() || 'OnlyOffice_Intro_Campaign';

      const columns = formData.cards.map((card) => {
        let text = card.descriptionEnabled && card.description ? card.description.trim() : '';

        if (card.priceEnabled && card.priceValue) {
          if (text) text += '\n';
          text += `¥${card.priceValue}`;
        }
        if (!text) text = ' ';

        const column: any = {
          thumbnailImageUrl: card.publicImageUrl || '',
          imageBackgroundColor: '#FFFFFF',
          title: card.header || 'Untitled',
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
            label: 'View Detail',
            uri: 'https://developer.line.biz/',
          });
        }

        return column;
      });

      const finalJson = {
        channelType: 'LINE',
        parameterFormat: 'NAMED',
        language: 'en',
        status: 'ACTIVE',
        subCategory: 'carousel',
        category: 'TEMPLATE',
        components: {
          type: 'carousel',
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
      await createContact(finalJson).unwrap();

      // 5. Success
      toast.success(
        `Template saved successfully! Cards: ${formData.cards.length}${
          successfulUploads > 0 ? `, Uploaded: ${successfulUploads}` : ''
        }`
      );

      setIsProcessing(false);
    } catch (error) {
      setIsProcessing(false);
      console.error('Save failed:', error);
      toast.error(
        'Failed to save template: ' + (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  });

  const handleImageUpload = (index: number, file: File | null | undefined) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const newImages = [...currentCard.images];
      newImages[index] = result;
      updateCurrentCard('images', newImages);
      generateForCard(currentCard.id, newImages, currentCard.imageCount);
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = (index: number) => {
    const newImages = [...currentCard.images];
    newImages[index] = String.fromCharCode(65 + index);
    updateCurrentCard('images', newImages);
    generateForCard(currentCard.id, newImages, currentCard.imageCount);
  };

  const handleManualUpload = async () => {
    if (!hasThumbnailDataUrl(currentCard)) {
      toast.error('No thumbnail to upload');
      return;
    }
    const url = await uploadThumbnail(currentCard.id);
    if (url) toast.success(`Thumbnail uploaded: ${url}`);
    else toast.error('Upload failed');
  };

  const currentCombined = combinedImages[currentCard.id] || '';

  return (
    <Box
      sx={{
        p: isMobile ? 2 : 3,
        bgcolor: '#f9fafb',
        minHeight: '100vh',
        pb: isMobile ? 8 : 3,
      }}
    >
      <Form methods={methods} onSubmit={onSubmit}>
        {/* Display validation errors */}
        {Object.keys(errors).length > 0 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            <Typography sx={{ fontWeight: 600, mb: 1 }}>
              Please fix the following errors:
            </Typography>
            {errors.itemName && (
              <Typography sx={{ fontSize: '14px', ml: 2 }}>• {errors.itemName.message}</Typography>
            )}
            {errors.cards &&
              Array.isArray(errors.cards) &&
              errors.cards.map((cardError, idx) => {
                if (!cardError) return null;
                return Object.entries(cardError).map(([field, error]) => {
                  if (field === 'id' || !error) return null;
                  return (
                    <Typography key={`${idx}-${field}`} sx={{ fontSize: '14px', ml: 2 }}>
                      • Card {idx + 1} - {field}: {(error as any).message}
                    </Typography>
                  );
                });
              })}
          </Alert>
        )}

        <Box sx={{ mb: 3 }}>
          <Typography variant={isMobile ? 'subtitle1' : 'h6'} sx={{ fontWeight: 600, mb: 3 }}>
            Card settings
          </Typography>

          <Paper sx={{ p: isMobile ? 2 : 3, mb: 3, boxShadow: 1 }}>
            <Box
              sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2, mb: 2 }}
            >
              <Typography sx={{ width: isMobile ? '100%' : '160px', pt: isMobile ? 0 : 1.5 }}>
                Item name
              </Typography>
              <Box sx={{ flex: 1 }}>
                <Field.Text
                  name="itemName"
                  placeholder="Item name"
                  inputProps={{ maxLength: 100 }}
                  sx={{ width: '100%' }}
                />
                <Typography variant="caption" color="text.secondary">
                  {watch('itemName')?.length || 0}/100
                </Typography>
              </Box>
            </Box>
          </Paper>

          <Box sx={{ display: 'flex', gap: 1, mb: 2, overflowX: 'auto' }}>
            {fields.map((field, index) => (
              <Button
                key={field.id}
                variant={index === currentCardIndex ? 'contained' : 'outlined'}
                onClick={() => setCurrentCardIndex(index)}
              >
                {index + 1}
              </Button>
            ))}
            <Button variant="outlined" onClick={handleAddCard}>
              Add card
            </Button>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <CardTemplateCarousel
              cards={cards}
              currentCardIndex={currentCardIndex}
              setCurrentCardIndex={setCurrentCardIndex}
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
              itemName={watch('itemName')}
              setItemName={(value: any) => setValue('itemName', value)}
              currentCard={currentCard}
              currentCardIndex={currentCardIndex}
              isMobile={isMobile}
              errors={{}}
              setErrors={() => {}}
              updateCurrentCard={updateCurrentCard}
              handleImageUpload={handleImageUpload}
              handleImageRemove={handleImageRemove}
              currentCombined={currentCombined}
              handleManualUpload={handleManualUpload}
              currentCardPublicImageUrl={currentCard?.publicImageUrl || ''}
              generateForCard={generateForCard}
              handleTypeChange={handleTypeChange}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isProcessing || isCreating}
            sx={{
              display: 'flex',
              gap: 1,
              alignItems: 'center',
            }}
          >
            {(isProcessing || isCreating) && <CircularProgress size={20} sx={{ color: 'white' }} />}
            {isProcessing || isCreating ? 'Processing...' : 'Submit'}
          </Button>
        </Box>
      </Form>
    </Box>
  );
}
