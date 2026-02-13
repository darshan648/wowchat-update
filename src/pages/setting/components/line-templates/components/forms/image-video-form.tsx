import type { SelectChangeEvent } from '@mui/material';
import type {
  FormValues,
  AreaCoordinates,
  SelectedTemplate,
} from 'src/pages/setting/utils/linetemplate.type';

import { z } from 'zod';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import React, { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import {
  Box,
  Chip,
  Card,
  Radio,
  Stack,
  Paper,
  Button,
  Select,
  MenuItem,
  useTheme,
  Accordion,
  TextField,
  Typography,
  RadioGroup,
  FormControl,
  useMediaQuery,
  InputAdornment,
  AccordionSummary,
  AccordionDetails,
  FormControlLabel,
  CircularProgress,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';
import { uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { LineTemplateModal } from '../shared/template-modal';
import { ImageUploadModal } from '../shared/image-upload-modal';
import { useCreateLineTemplateMutation } from '../../slice/linetemplateapi';

interface TemplateBox {
  flex: number;
}

interface Props {
  contentType: 'image' | 'video';
  channelId: string;
}

const ImageVideoTemplateForm: React.FC<Props> = (props) => {
  const { contentType, channelId } = props;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { t } = useTranslate('translation');

  // Content type selector

  // Video upload states
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoFileName, setVideoFileName] = useState<string>('-');
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const videoDurationRef = useRef<number>(0);
  const [videoWidth, setVideoWidth] = useState<number>(0);
  const [videoHeight, setVideoHeight] = useState<number>(0);
  const [videoThumbnail, setVideoThumbnail] = useState<any | null>(null);
  const videoThumbnailRef = useRef<any | null>(null);
  const [actionButton, setActionButton] = useState<'hide' | 'display'>('display');
  const [actionLabel, setActionLabel] = useState<string>('learn-more');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [customLabel, setCustomLabel] = useState<string>('');

  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [selectedTemplate, setSelectedTemplate] = useState<SelectedTemplate | null>(null);
  const [uploadedImages, setUploadedImages] = useState<(string | null)[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [expandedActions, setExpandedActions] = useState<number[]>([]);
  const [createTemplate, { isLoading: isCreating }] = useCreateLineTemplateMutation();
  const [selectsize, setselectsize] = useState<string>();
  const navigate = useNavigate();

  // Dynamic validation schema based on content type
  const validationSchema = useMemo(() => {
    const baseSchema = {
      itemName: z
        .string()
        .min(1, t('ITEM_NAME_REQUIRED'))
        .max(100, t('ITEM_NAME_MUST_NOT_EXCEED_100_CHARS'))
        .refine((val) => val.trim().length > 0, {
          message: t('ITEM_NAME_CANNOT_BE_EMPTY'),
        }),
    };

    if (contentType === 'image') {
      const imageSchema = z
        .object({
          ...baseSchema,
          selectedTemplate: z.any().nullable(),
          uploadedImages: z.array(z.string().nullable()).optional(),
          actions: z
            .array(
              z.object({
                type: z.enum(['Text', 'URL', 'Postback'], {
                  required_error: t('ACTION_TYPE_REQUIRED'),
                }),
                text: z.string(),
              })
            )
            .min(1, t('AT_LEAST_ONE_ACTION_REQUIRED')),
        })
        .superRefine((data, ctx) => {
          // Must select template
          if (!data.selectedTemplate) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['selectedTemplate'],
              message: t('PLEASE_SELECT_TEMPLATE'),
            });
          }

          // Must upload images
          if (
            !data.uploadedImages ||
            data.uploadedImages.filter((img) => img !== null).length === 0
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['uploadedImages'],
              message: t('PLEASE_UPLOAD_AT_LEAST_ONE_IMAGE'),
            });
          }

          // Validate actions
          data.actions.forEach((action, index) => {
            const { type, text } = action;

            if (!text || text.trim().length === 0) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['actions', index, 'text'],
                message: t(type === 'URL' ? 'ACTION_URL_REQUIRED' : 'ACTION_TEXT_REQUIRED', {
                  action: String.fromCharCode(65 + index),
                }),
              });
              return;
            }

            // URL validation
            if (type === 'URL') {
              if (text.length > 1000) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['actions', index, 'text'],
                  message: t('URL_MUST_NOT_EXCEED_1000_CHARS'),
                });
              }

              try {
                new URL(text);
              } catch {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['actions', index, 'text'],
                  message: t('ENTER_VALID_URL'),
                });
              }
            }

            // Text/Postback validation
            if (type === 'Text' || type === 'Postback') {
              if (text.length > 300) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['actions', index, 'text'],
                  message:
                    type === 'Text'
                      ? t('TEXT_MUST_NOT_EXCEED_300_CHARS')
                      : t('POSTBACK_MUST_NOT_EXCEED_300_CHARS'),
                });
              }
            }
          });
        });

      return imageSchema;
    }

    // Video validation schema
    const videoSchema = z.object({
      ...baseSchema,
      videoFile: z.any().nullable(),
      linkUrl: z.string().optional(),
      customLabel: z.string().optional(),
      actions: z.array(z.any()).optional(),
    });

    return videoSchema.superRefine((data, ctx) => {
      // Video file validation
      if (!data.videoFile) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['videoFile'],
          message: t('PLEASE_UPLOAD_VIDEO_FILE'),
        });
      }

      if (data.videoFile && data.videoFile.size > 200 * 1024 * 1024) {
        // 200MB limit
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['videoFile'],
          message: t('VIDEO_SIZE_MUST_NOT_EXCEED_200MB'),
        });
      }

      if (videoDurationRef.current === 0) {
        if (data.videoFile) {
          // Only check duration if file exists
          if (videoDurationRef.current === 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['videoFile'],
              message: t('VIDEO_DURATION_COULD_NOT_BE_DETERMINED'),
            });
          }
        }
      }

      if (videoDurationRef.current > 60000) {
        // 60 seconds
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['videoFile'], // Map to videoFile
          message: t('VIDEO_DURATION_MUST_NOT_EXCEED_60_SECONDS'),
        });
      }

      if (data.videoFile && !videoThumbnailRef.current) {
        // If file exists but no thumbnail
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['videoFile'], // Map to videoFile or maybe a new field? videoFile seems appropriate.
          message: t('VIDEO_THUMBNAIL_COULD_NOT_BE_GENERATED'),
        });
      }

      // Action button validation when displayed
      if (actionButton === 'display') {
        if (!linkUrl || linkUrl.trim().length === 0) {
          // For action button errors, where should they go?
          // User said "Any action-related errors should be shown in the action field."
          // This is the separate action button below.
          // I'll leave these mapped to 'itemName' OR map to a new 'actionUrl' field if I added it.
          // Plan didn't explicitly add actionUrl to FormValues.
          // I will leave these as is for now or map to itemName.
          // Actually, let's map to itemName as fallback, or better, add actionUrl to form.
          // For now, I'll keep them on itemName to avoid over-engineering if not requested.
          // WAIT, user said "Any action-related errors should be shown in the action field."
          // This might refer to the "Actions" list in Image template OR the "Action Button" in Video template.
          // For Video template "Action Button", there is a Link URL field.
          // I should probably map it there.
          // Let's create a 'linkUrl' field in FormValues?
          // For this iteration, I will stick to the Big 3 (Template, Image, Video) and leave this one on itemName unless I see a better spot.
          // ... actually current implementation puts it on 'itemName'.
          // I will leave it on 'itemName' for now to minimize scope creep unless it's critical.
          // User query: "Any action-related errors should be shown in the action field."
          // This likely refers to the Image Actions (which I fixed above to map to `actions.x.text`).
          // So I'll assume that's covered.

          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['linkUrl'],
            message: t('LINK_URL_REQUIRED_WHEN_ACTION_BUTTON_DISPLAYED'),
          });
        } else {
          try {
            new URL(linkUrl);
          } catch {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['linkUrl'],
              message: t('PLEASE_ENTER_VALID_LINK_URL'),
            });
          }
        }

        if (actionLabel === 'custom') {
          if (!customLabel || customLabel.trim().length === 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['customLabel'],
              message: t('CUSTOM_LABEL_REQUIRED'),
            });
          }
          if (customLabel.length > 20) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['customLabel'],
              message: t('CUSTOM_LABEL_MUST_NOT_EXCEED_20_CHARS'),
            });
          }
        }
      }
    });
  }, [
    t,
    contentType,
    // selectedTemplate, // Removed from dep array as it's passed in data now? No, useForm doesn't re-run validation schema creation automatically if deps change, but useMemo does.
    // actually Zod schema doesn't need values if they are passed in `data`.
    // But I used `videoDuration` from closure. So I MUST keep it in deps.
    // videoDuration, // Removed from dep array as we use ref
    // videoThumbnail, // Ref used
    actionButton,
    linkUrl,
    actionLabel,
    customLabel,
  ]);

  // Default values based on content type
  const defaultValues = useMemo(() => {
    if (contentType === 'image') {
      return {
        itemName: '',
        actions: [{ type: 'Text' as const, text: '' }],
        selectedTemplate: null,
        uploadedImages: [],
      };
    }
    return {
      itemName: '',
      actions: [],
      videoFile: null,
    };
  }, [contentType]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(validationSchema as any),
    defaultValues,
    mode: 'onChange',
  });

  const {
    control,
    watch,
    setValue,
    handleSubmit,
    reset,
    register,
    formState: { errors, isSubmitted, isValid, touchedFields },
  } = methods;

  // Register custom fields
  useEffect(() => {
    register('selectedTemplate');
    register('uploadedImages');
    register('videoFile');
    register('linkUrl');
    register('customLabel');
  }, [register]);

  // Reset form and local state when content type changes
  useEffect(() => {
    reset(defaultValues);
    setVideoFile(null);
    setVideoFileName('-');
    setVideoDuration(0);
    videoDurationRef.current = 0;
    setVideoWidth(0);
    setVideoHeight(0);
    setVideoThumbnail(null);
    videoThumbnailRef.current = null;
    setActionButton('display');
    setActionLabel('learn-more');
    setLinkUrl('');
    setCustomLabel('');
    setSelectedTemplate(null);
    setUploadedImages([]);
    setExpandedActions([]);
  }, [contentType, defaultValues, reset]);

  // Sync state to form values for validation
  useEffect(() => {
    setValue('selectedTemplate', selectedTemplate, { shouldValidate: true });
  }, [selectedTemplate, setValue, isSubmitted]);

  useEffect(() => {
    setValue('uploadedImages', uploadedImages, { shouldValidate: true });
  }, [uploadedImages, setValue, isSubmitted]);

  useEffect(() => {
    setValue('videoFile', videoFile, { shouldValidate: true });
  }, [videoFile, setValue, isSubmitted]);

  useEffect(() => {
    setValue('linkUrl', linkUrl, { shouldValidate: true });
  }, [linkUrl, setValue, isSubmitted]);

  useEffect(() => {
    setValue('customLabel', customLabel, { shouldValidate: true });
  }, [customLabel, setValue, isSubmitted]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'actions',
  });

  const numSections = selectedTemplate ? selectedTemplate.boxes.length : 0;
  const uploadedCount = uploadedImages.filter((img) => img !== null).length;
  const itemNameWatch = watch('itemName');
  const isHorizontal = selectedTemplate
    ? selectedTemplate.id.includes('s1-5') ||
      selectedTemplate.id.includes('s1-6') ||
      selectedTemplate.id.includes('l2-2') ||
      selectedTemplate.id.includes('l3-3')
    : false;

  const calculateAreaCoordinates = (
    templateId: string,
    boxIndex: number,
    totalBoxes: number
  ): AreaCoordinates => {
    if (!selectedTemplate) {
      throw new Error('No template selected');
    }

    const sizeMatch = selectedTemplate.size.match(/(\d+)\s*×\s*(\d+)/);
    const baseWidth = 1040;
    const baseHeight = sizeMatch ? parseInt(sizeMatch[2]) : 1040;

    const totalFlex = selectedTemplate.boxes.reduce((sum, box) => sum + box.flex, 0);
    const isHorizontalNew =
      templateId.includes('s1-5') ||
      templateId.includes('s1-6') ||
      templateId.includes('l2-2') ||
      templateId.includes('l3-3');

    if (isHorizontalNew) {
      let xOffset = 0;
      for (let i = 0; i < boxIndex; i++) {
        xOffset += (selectedTemplate.boxes[i].flex / totalFlex) * baseWidth;
      }
      return {
        x: Math.round(xOffset),
        y: 0,
        width: Math.round((selectedTemplate.boxes[boxIndex].flex / totalFlex) * baseWidth),
        height: baseHeight,
      };
    } else {
      let yOffset = 0;
      for (let i = 0; i < boxIndex; i++) {
        yOffset += (selectedTemplate.boxes[i].flex / totalFlex) * baseHeight;
      }
      return {
        x: 0,
        y: Math.round(yOffset),
        width: baseWidth,
        height: Math.round((selectedTemplate.boxes[boxIndex].flex / totalFlex) * baseHeight),
      };
    }
  };

  const combineImages = async (): Promise<Blob> => {
    if (!selectedTemplate || uploadedImages.filter((img) => img !== null).length === 0) {
      throw new Error('No template selected or no images uploaded');
    }

    return new Promise((resolve, reject) => {
      try {
        const sizeMatch = selectedTemplate.size.match(/(\d+)\s*×\s*(\d+)/);
        const canvasWidth = 1040;
        const canvasHeight = sizeMatch ? parseInt(sizeMatch[2]) : 1040;

        const canvas = document.createElement('canvas');
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        const imagePromises = uploadedImages.map(
          (imgData, index) =>
            new Promise<void>((resolveImg) => {
              if (!imgData) {
                resolveImg();
                return;
              }

              const img = new Image();
              img.onload = () => {
                try {
                  const coords = calculateAreaCoordinates(
                    selectedTemplate.id,
                    index,
                    uploadedImages.length
                  );
                  ctx.drawImage(img, coords.x, coords.y, coords.width, coords.height);
                  resolveImg();
                } catch (error) {
                  resolveImg();
                }
              };
              img.onerror = () => {
                resolveImg();
              };
              img.src = imgData;
            })
        );

        Promise.all(imagePromises)
          .then(() => {
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  resolve(blob);
                } else {
                  reject(new Error('Could not create blob from canvas'));
                }
              },
              'image/jpeg',
              0.95
            );
          })
          .catch(reject);
      } catch (error) {
        reject(error);
      }
    });
  };

  const onImageVideoSubmit = handleSubmit(async (formData: FormValues) => {
    setIsProcessing(true);

    try {
      if (contentType === 'video') {
        if (!channelId) {
          toast.error(t('PLEASE_SELECT_CHANNEL'));
          setIsProcessing(false);
          return;
        }

        if (!videoFile || !videoThumbnail) {
          toast.error(t('VIDEO_FILE_AND_THUMBNAIL_REQUIRED'));
          setIsProcessing(false);
          return;
        }

        /* ---------------------- Upload Video ---------------------- */
        const {
          url: videoUrl,
          mimeType: videoMimeType,
          publicUrl: videoPublicUrl,
        } = await putPresignedMediaUrl({
          fileName: videoFile.name || 'video.mp4',
          fileType: videoFile.type || 'video/mp4',
          isPublic: true,
        }).unwrap();

        await uploadFileToGCS(videoFile, videoUrl, videoMimeType);

        /* ---------------------- Upload Thumbnail ---------------------- */
        const thumbnailFileName = `${videoFileName.split('.')[0]}_thumbnail.jpg`;

        const {
          url: thumbUrl,
          mimeType: thumbMimeType,
          publicUrl: thumbPublicUrl,
        } = await putPresignedMediaUrl({
          fileName: thumbnailFileName,
          fileType: 'image/jpeg',
          isPublic: true,
        }).unwrap();

        await uploadFileToGCS(videoThumbnail, thumbUrl, thumbMimeType);

        const videoId = videoPublicUrl.split('/').pop() || videoFileName;

        /* ---------------------- FIXED ACTION CONFIG ---------------------- */
        const buttonLabelText =
          actionLabel === 'custom'
            ? customLabel
            : actionLabels.find((l) => l.value === actionLabel)?.label || t('LEARN_MORE');

        let actionConfig: any = {};

        if (actionButton === 'display') {
          actionConfig = {
            type: 'uri',
            label: buttonLabelText,
            uri: linkUrl || 'https://example.com',
          };
        } else {
          actionConfig = {
            type: 'none',
            label: 'Hidden',
          };
        }

        /* ---------------------- VIDEO TEMPLATE PAYLOAD ---------------------- */
        const template: any = {
          title: formData.itemName || 'Video Template',
          videoKey: videoPublicUrl,
          videoId,
          videoWidth,
          videoHeight,
          videoThumbUrl: thumbPublicUrl,
          videoFileName,
          videoDuration,
          type: 'NO_BANNER',
          actions: [actionConfig], // <-- FIXED
        };

        const response = {
          channelId,
          channelType: 'LINE',
          parameterFormat: 'NAMED',
          language: 'en',
          status: 'ACTIVE',
          subCategory: 'VIDEO',
          category: 'VIDEO',
          components: {
            type: 'video',
            altText: formData.itemName || 'Video Template',
            template,
          },
          extraData: '{}',
          name: formData.itemName || 'Video Template',
        };

        await createTemplate(response).unwrap();
        toast.success(t('TEMPLATE_CREATED_SUCCESSFULLY'));
        navigate(paths.setting.lineTemplate.root);

        setIsProcessing(false);
        return;
      }

      if (!selectedTemplate) {
        toast.error(t('PLEASE_SELECT_TEMPLATE'));
        setIsProcessing(false);
        return;
      }

      if (!channelId) {
        toast.error(t('PLEASE_SELECT_CHANNEL'));
        setIsProcessing(false);
        return;
      }

      const allImagesUploaded = uploadedImages.every((img) => img !== null);
      if (!allImagesUploaded) {
        toast.error(t('PLEASE_UPLOAD_ALL_REQUIRED_IMAGES'));
        setIsProcessing(false);
        return;
      }

      /* ---------------------- Combine Images ---------------------- */
      const combinedBlob = await combineImages();
      const filename = `line-template-${selectedTemplate?.id || 'default'}-${Date.now()}.jpg`;

      const combinedFile = new File([combinedBlob], filename, {
        type: 'image/jpeg',
      });

      const { url, mimeType, publicUrl } = await putPresignedMediaUrl({
        fileName: combinedFile.name,
        fileType: combinedFile.type,
        isPublic: true,
      }).unwrap();

      await uploadFileToGCS(combinedFile, url, mimeType);

      /* ---------------------- Build Action Coordinates ---------------------- */
      const numSectionsUpdate = selectedTemplate?.boxes.length || 1;

      const actionConfigs = formData.actions.map((action: any, index: number) => {
        const area = calculateAreaCoordinates(selectedTemplate.id, index, numSectionsUpdate);

        const config: any = { area };
        let label = '';

        if (action.type === 'Text') {
          config.type = 'message';
          config.text = action.text;
          label =
            action.text?.slice(0, 20) + (action.text.length > 20 ? '...' : '') || 'Send message';
        }

        if (action.type === 'URL') {
          config.type = 'uri';
          try {
            const urlObj = new URL(action.text);
            label = `Open ${urlObj.hostname}`;
          } catch {
            label = 'Open Link';
          }
          config.uri = action.text;
        }

        if (action.type === 'Postback') {
          config.type = 'postback';
          config.data = action.text;
          label = action.text?.slice(0, 20) + (action.text.length > 20 ? '...' : '') || 'Postback';
        }

        config.label = label;
        return config;
      });

      /* ---------------------- IMAGEMAP PAYLOAD ---------------------- */
      const response = {
        name: formData.itemName || 'Image Template',
        channelId,
        channelType: 'LINE',
        parameterFormat: 'NAMED',
        language: 'en',
        status: 'ACTIVE',
        subCategory: 'imagemap',
        category: 'TEMPLATE',
        components: {
          type: 'imagemap',
          altText: formData.itemName || 'Image Template',
          template: {
            type: 'imagemap',
            thumbnailImageUrl: publicUrl,
            title: formData.itemName || 'Image Template',
            text: t('BUILD_SMART_SOLUTION_TXT'),
            actions: actionConfigs,
          },
        },
        extraData: '{}',
      };

      await createTemplate(response).unwrap();
      toast.success(t('TEMPLATE_CREATED_SUCCESSFULLY'));
      navigate(paths.setting.lineTemplate.root);
      setIsProcessing(false);
    } catch (error) {
      setIsProcessing(false);
      console.error('Error processing template:', error);
      toast.error(
        'Error creating template: ' + (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  });

  const handleActionToggle = (index: number) => {
    setExpandedActions((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleActionTypeChange = (index: number, newType: 'Text' | 'URL' | 'Postback') => {
    setValue(`actions.${index}.type` as const, newType);
  };

  // Generate thumbnail from first video frame
  const generateThumbnail = (video: HTMLVideoElement): Promise<Blob | null> => new Promise((resolve) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          toast.error(t('COULD_NOT_GENERATE_THUMBNAIL'));
          resolve(null);
          return;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              setVideoThumbnail(blob);
              videoThumbnailRef.current = blob;
              toast.success(t('VIDEO_THUMBNAIL_GENERATED_SUCCESSFULLY'));
              resolve(blob);
            } else {
              toast.error(t('COULD_NOT_CREATE_THUMBNAIL_BLOB'));
              resolve(null);
            }
          },
          'image/jpeg',
          0.95
        );
      } catch (error) {
        console.error('Error generating thumbnail:', error);
        toast.error(t('ERROR_GENERATING_THUMBNAIL'));
        resolve(null);
      }
    });

  // Video upload handler with validation
  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('video/')) {
      toast.error(t('PLEASE_UPLOAD_VALID_VIDEO_FILE'));
      return;
    }

    if (file.size > 200 * 1024 * 1024) {
      toast.error(t('VIDEO_SIZE_MUST_NOT_EXCEED_200MB'));
      return;
    }

    setVideoFile(file);
    // setValue('videoFile', file, { shouldValidate: true, shouldTouch: true }); // Moved to after metadata load
    setVideoFileName(file.name);

    const video = document.createElement('video');
    video.preload = 'metadata';

    video.onloadedmetadata = async function () {
      window.URL.revokeObjectURL(video.src);

      const duration = video.duration;
      const width = video.videoWidth;
      const height = video.videoHeight;

      if (duration && !isNaN(duration)) {
        videoDurationRef.current = Math.round(duration * 1000);
        setVideoDuration(Math.round(duration * 1000));
      }

      if (duration > 60) {
        toast.error(t('VIDEO_DURATION_MUST_NOT_EXCEED_60_SECONDS'));
        setVideoFile(null);
        setVideoFileName('-');
        videoDurationRef.current = 0;
        setVideoDuration(0);
        return;
      }

      setVideoWidth(width);
      setVideoHeight(height);

      await generateThumbnail(video);

      // Now set form value to trigger validation with correct duration and thumbnail
      setValue('videoFile', file, { shouldValidate: true, shouldTouch: true });

      toast.success(t('VIDEO_UPLOADED_SUCCESSFULLY'));
    };

    video.onerror = () => {
      toast.error(t('ERROR_LOADING_VIDEO_FILE'));
      setVideoFile(null);
      setVideoFileName('-');
    };

    video.src = URL.createObjectURL(file);
  };

  const getFormattedDuration = (): string => {
    const seconds = Math.floor(videoDuration / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const actionLabels = [
    { value: 'learn-more', label: t('LEARN_MORE') },
    { value: 'install-app', label: t('INSTALL_APP') },
    { value: 'purchase', label: t('PURCHASE') },
    { value: 'preregister', label: t('PREREGISTER') },
    { value: 'enter', label: t('ENTER') },
    { value: 'apply', label: t('APPLY') },
    { value: 'join-event', label: t('JOIN_EVENT') },
    { value: 'vote', label: t('VOTE') },
    { value: 'search-store', label: t('SEARCH_STORE') },
    { value: 'contact-us', label: t('CONTACT_US') },
    { value: 'request-materials', label: t('REQUEST_MATERIALS') },
    { value: 'view-videos', label: t('VIEW_MORE_VIDEOS') },
  ];

  const resetActionValues = useCallback(() => {
    const currentActions = watch('actions');
    currentActions.forEach((_: any, index: number) => {
      setValue(`actions.${index}.type`, 'Text');
      setValue(`actions.${index}.text`, '');
    });
  }, [setValue, watch]);

  const handleTemplateApply = (template: SelectedTemplate): void => {
    setSelectedTemplate(template);
    setValue('selectedTemplate', template, { shouldValidate: true, shouldTouch: true });
    setIsModalOpen(false);
    resetActionValues();
  };

  const handleImagesUpdate = (newImages: (string | null)[]): void => {
    setUploadedImages(newImages);
    setValue('uploadedImages', newImages, { shouldValidate: true, shouldTouch: true });
    setIsImageModalOpen(false);
    const uploadedCountNew = newImages.filter((img) => img !== null).length;
    toast.success(`${uploadedCountNew} ${t('IMAGES_UPLOADED_SUCCESSFULLY')}`);
  };

  useEffect(() => {
    if (selectedTemplate && contentType === 'image') {
      const numSectionsNew = selectedTemplate.boxes.length;
      const currentActions = watch('actions');
      const currentLength = currentActions.length;

      if (currentLength < numSectionsNew) {
        for (let i = currentLength; i < numSectionsNew; i++) {
          append({ type: 'Text', text: '' });
        }
      } else if (currentLength > numSectionsNew) {
        for (let i = currentLength - 1; i >= numSectionsNew; i--) {
          remove(i);
        }
      }

      if (expandedActions.length === 0) {
        setExpandedActions([0]);
      }
      if (uploadedImages.length !== numSectionsNew) {
        setUploadedImages(new Array(numSectionsNew).fill(null));
      }
    }
  }, [selectedTemplate, contentType, append, remove, watch]);

  return (
    <>
      <Form methods={methods} onSubmit={onImageVideoSubmit}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
            {contentType === 'image' ? t('IMAGE_TEMPLATE') : t('VIDEO_TEMPLATE')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('CREATE_CUSTOMIZE_TEMPLATE', {
              contentType: contentType === 'image' ? t('IMAGE') : t('VIDEO'),
            })}
          </Typography>
        </Box>

        {/* Validation Errors */}
        {/* {Object.keys(errors).length > 0 && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 1,
              '& .MuiAlert-message': { width: '100%' },
            }}
          >
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Please fix the following errors:
            </Typography>
            <Stack spacing={0.5}>
              {errors.itemName && (
                <Typography variant="body2">
                  • Item Name: {errors.itemName.message as string}
                </Typography>
              )}
              {errors.actions &&
                Array.isArray(errors.actions) &&
                errors.actions.map(
                  (actionError: any, idx: number) =>
                    actionError &&
                    typeof actionError === 'object' &&
                    'text' in actionError && (
                      <Typography key={idx} variant="body2">
                        • Action {String.fromCharCode(65 + idx)}:{' '}
                        {actionError.text?.message as string}
                      </Typography>
                    )
                )}
            </Stack>
          </Alert>
        )} */}

        {/* Basic Information Card */}
        <Card sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
            {t('BASIC_INFORMATION')}
          </Typography>

          <Stack spacing={3}>
            {/* Item ID */}
            {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Typography sx={{ width: 120, flexShrink: 0, color: 'text.secondary' }}>
                {t('ITEM_ID')}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                {t('ISSUED_AFTER_CREATION')}
              </Typography>
            </Box> */}

            {/* Item Name */}
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Typography sx={{ width: 140, flexShrink: 0, color: 'text.secondary' }}>
                  {t('TEMPLATE_NAME')} *
                </Typography>
                <Typography variant="caption" sx={{ ml: 'auto', color: 'text.disabled' }}>
                  {itemNameWatch?.length || 0}/100
                </Typography>
              </Box>
              <Field.Text
                name="itemName"
                placeholder={t('ENTER_ITEM_NAME')}
                fullWidth
                inputProps={{ maxLength: 100 }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1,
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'primary.main',
                    },
                  },
                }}
              />
              <Typography
                variant="caption"
                sx={{ mt: 1, color: 'text.secondary', display: 'block' }}
              >
                {t('ITEM_NAME_SHOWN_IN_NOTIFICATIONS')}
              </Typography>
            </Box>
          </Stack>
        </Card>

        {/* Content Settings */}
        {contentType === 'image' ? (
          // Image Template Settings
          <Card sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
              {t('TEMPLATE_CONFIGURATION')}
            </Typography>

            <Stack spacing={3}>
              {/* Preview and Controls */}
              <Box sx={{ display: 'flex', gap: 3, flexDirection: isMobile ? 'column' : 'row' }}>
                {/* Preview Area */}
                <Paper
                  sx={{
                    flex: 1,
                    minHeight: 300,
                    display: 'flex',
                    flexDirection: 'column',
                    p: 2,
                    bgcolor: 'background.default',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary' }}>
                    {t('PREVIEW')}
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {!selectedTemplate ? (
                      <Box sx={{ textAlign: 'center', p: 3 }}>
                        <Iconify
                          icon="mdi:image-outline"
                          width={48}
                          sx={{ color: 'text.disabled', mb: 2 }}
                        />
                        <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                          {t('SELECT_TEMPLATE_TO_PREVIEW')}
                        </Typography>
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: isHorizontal ? 'row' : 'column',
                          gap: 1,
                          height: '100%',
                          width: '100%',
                          p: 1,
                        }}
                      >
                        {selectedTemplate.boxes.map((box, idx) => (
                          <Paper
                            key={idx}
                            sx={{
                              flex: box.flex,
                              position: 'relative',
                              overflow: 'hidden',
                              bgcolor: 'transparent',
                              border: '1px dashed',
                              borderColor: 'divider',
                            }}
                          >
                            {uploadedImages[idx] ? (
                              <>
                                <Box
                                  component="img"
                                  src={uploadedImages[idx] || ''}
                                  alt={`Section ${idx + 1}`}
                                  sx={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                  }}
                                />
                                <Chip
                                  label={String.fromCharCode(65 + idx)}
                                  size="small"
                                  sx={{
                                    position: 'absolute',
                                    top: 8,
                                    left: 8,
                                    bgcolor: 'primary.main',
                                    color: 'primary.contrastText',
                                    fontWeight: 600,
                                  }}
                                />
                              </>
                            ) : (
                              <Box
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Typography variant="caption">Section {idx + 1}</Typography>
                              </Box>
                            )}
                          </Paper>
                        ))}
                      </Box>
                    )}
                  </Box>
                </Paper>

                {/* Controls */}
                <Stack spacing={3} sx={{ flex: 1 }}>
                  {/* Template Selection */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.primary' }}>
                      {t('TEMPLATE')}
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<Iconify icon="mdi:view-grid-outline" />}
                      onClick={() => setIsModalOpen(true)}
                      sx={{ minWidth: 140 }}
                    >
                      {selectedTemplate ? t('CHANGE_TEMPLATE') : t('SELECT_TEMPLATE')}
                    </Button>
                    {/* Errors */}
                    {(isSubmitted || touchedFields.selectedTemplate) && errors.selectedTemplate && (
                      <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                        {errors.selectedTemplate.message as string}
                      </Typography>
                    )}
                    {selectedTemplate && (
                      <Typography
                        variant="caption"
                        sx={{ mt: 1, color: 'text.secondary', display: 'block' }}
                      >
                        {selectedTemplate.size} • {selectedTemplate.boxes.length} {t('SECTION(S)')}
                      </Typography>
                    )}
                  </Box>

                  {/* Image Upload */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.primary' }}>
                      {t('IMAGES')}
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<Iconify icon="mdi:upload" />}
                      onClick={() => setIsImageModalOpen(true)}
                      disabled={!selectedTemplate}
                      sx={{ minWidth: 160 }}
                    >
                      {t('UPLOAD_IMAGES')}
                    </Button>
                    {(isSubmitted || touchedFields.uploadedImages) && errors.uploadedImages && (
                      <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                        {errors.uploadedImages.message as string}
                      </Typography>
                    )}
                    {numSections > 0 && (
                      <Box sx={{ mt: 1.5 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            mb: 0.5,
                          }}
                        >
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {t('UPLOAD_PROGRESS')}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color:
                                uploadedCount === numSections ? 'success.main' : 'primary.main',
                              fontWeight: 500,
                            }}
                          >
                            {uploadedCount}/{numSections}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            width: '100%',
                            height: 4,
                            bgcolor: 'grey.200',
                            borderRadius: 2,
                            overflow: 'hidden',
                          }}
                        >
                          <Box
                            sx={{
                              width: `${(uploadedCount / numSections) * 100}%`,
                              height: '100%',
                              bgcolor:
                                uploadedCount === numSections ? 'success.main' : 'primary.main',
                              transition: 'width 0.3s',
                            }}
                          />
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Stack>
              </Box>

              {/* Actions Section */}
              {fields.length > 0 && (
                <Box>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      mb: 2,
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 500 }}>
                      {t('ACTIONS')}
                    </Typography>
                    <Chip
                      label={`${fields.length} ${t('ACTION(S)')}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Box>

                  <Stack spacing={1}>
                    {fields.map((field, index) => {
                      const actionType = watch(`actions.${index}.type`);
                      const actionText = watch(`actions.${index}.text`);
                      const isExpanded = expandedActions.includes(index);
                      const maxLength = actionType === 'URL' ? 1000 : 300;
                      const placeholder =
                        actionType === 'URL' ? 'https://example.com' : t('ENTER_ACTION_TEXT');

                      const getActionDescription = () => {
                        switch (actionType) {
                          case 'URL':
                            return t('ENTER_URL_THAT_OPENS_WHEN_TAPPED');
                          case 'Postback':
                            return t('ENTER_POSTBACK_DATA_SENT_WHEN_TAPPED');
                          default:
                            return t('TEXT_SENT_AUTOMATICALLY_WHEN_TAPPED');
                        }
                      };

                      return (
                        <Accordion
                          key={field.id}
                          expanded={isExpanded}
                          onChange={() => handleActionToggle(index)}
                          sx={{
                            borderRadius: 1,
                            '&:before': { display: 'none' },
                            '&.Mui-expanded': {
                              margin: 0,
                              boxShadow: '0 0 0 1px rgba(25, 118, 210, 0.3)',
                            },
                          }}
                        >
                          <AccordionSummary
                            expandIcon={<Iconify icon="mdi:chevron-down" />}
                            sx={{
                              borderRadius: 1,
                              '&.Mui-expanded': {
                                borderBottomLeftRadius: 0,
                                borderBottomRightRadius: 0,
                              },
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Chip
                                label={`${t('ACTION')} ${String.fromCharCode(65 + index)}`}
                                size="small"
                                color="primary"
                                sx={{ fontWeight: 500 }}
                              />
                              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                {t(actionType.toUpperCase()) || 'Select type'}
                              </Typography>
                            </Box>
                          </AccordionSummary>

                          <AccordionDetails sx={{ pt: 2 }}>
                            <Stack spacing={2}>
                              <Box>
                                <Typography
                                  variant="subtitle2"
                                  sx={{ mb: 1, color: 'text.primary' }}
                                >
                                  {t('ACTION_TYPE')}
                                </Typography>
                                <FormControl fullWidth size="small">
                                  <Select
                                    value={actionType}
                                    onChange={(e: SelectChangeEvent<'Text' | 'URL' | 'Postback'>) =>
                                      handleActionTypeChange(
                                        index,
                                        e.target.value as 'Text' | 'URL' | 'Postback'
                                      )
                                    }
                                  >
                                    <MenuItem value="Text">{t('TEXT')}</MenuItem>
                                    <MenuItem value="URL">{t('URL')}</MenuItem>
                                    {/* <MenuItem value="Postback">{t('POSTBACK')}</MenuItem> */}
                                  </Select>
                                </FormControl>
                                <Typography
                                  variant="caption"
                                  sx={{ mt: 0.5, color: 'text.secondary', display: 'block' }}
                                >
                                  {getActionDescription()}
                                </Typography>
                              </Box>

                              <Box>
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    mb: 1,
                                  }}
                                >
                                  <Typography variant="subtitle2" sx={{ color: 'text.primary' }}>
                                    {actionType === 'URL' ? t('URL') : t('CONTENT')}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                                    {actionText?.length || 0}/{maxLength}
                                  </Typography>
                                </Box>
                                <Field.Text
                                  name={`actions.${index}.text` as const}
                                  placeholder={placeholder}
                                  multiline
                                  rows={3}
                                  inputProps={{ maxLength }}
                                  fullWidth
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: 1,
                                    },
                                  }}
                                />
                              </Box>
                            </Stack>
                          </AccordionDetails>
                        </Accordion>
                      );
                    })}
                  </Stack>
                </Box>
              )}
            </Stack>
          </Card>
        ) : (
          // Video Template Settings
          <Card sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
              {t('VIDEO_SETTINGS')}
            </Typography>

            <Stack spacing={3}>
              {/* Video Upload and Preview */}
              <Box sx={{ display: 'flex', gap: 3, flexDirection: isMobile ? 'column' : 'row' }}>
                {/* Upload Area */}
                <Box sx={{ flex: 1 }}>
                  <Paper
                    sx={{
                      border: '2px dashed',
                      borderColor: 'divider',
                      borderRadius: 2,
                      p: 4,
                      textAlign: 'center',
                      cursor: 'pointer',
                      bgcolor: 'background.default',
                      transition: 'all 0.3s',
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'primary.lighter',
                      },
                    }}
                    onClick={() => document.getElementById('video-upload')?.click()}
                  >
                    <input
                      id="video-upload"
                      type="file"
                      accept="video/*"
                      style={{ display: 'none' }}
                      onChange={handleVideoUpload}
                    />
                    <Iconify
                      icon="mdi:cloud-upload-outline"
                      width={48}
                      sx={{ color: 'primary.main', mb: 2 }}
                    />
                    <Typography variant="h6" sx={{ mb: 1, color: 'text.primary' }}>
                      {t('UPLOAD_VIDEO')}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                      {t('CLICK_OR_DRAG_TO_UPLOAD')}
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={
                        <Iconify icon="mdi:video-outline" sx={{ color: 'text.secondary' }} />
                      }
                    >
                      {t('BROWSE_FILES')}
                    </Button>
                  </Paper>

                  {(isSubmitted || touchedFields.videoFile) && errors.videoFile && (
                    <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                      {errors.videoFile.message as string}
                    </Typography>
                  )}

                  {/* Video Details */}
                  {videoFileName && (
                    <Paper sx={{ p: 2, mt: 2, borderRadius: 1, bgcolor: 'background.neutral' }}>
                      <Stack spacing={1}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {t('FILE_NAME')}:
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 500, color: 'text.primary' }}
                          >
                            {videoFileName}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {t('DURATION')}:
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 500, color: 'text.primary' }}
                          >
                            {videoDuration > 0 ? getFormattedDuration() : '-'}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {t('DIMENSIONS')}:
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 500, color: 'text.primary' }}
                          >
                            {videoWidth > 0 && videoHeight > 0
                              ? `${videoWidth}×${videoHeight}`
                              : '-'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  )}
                </Box>

                {/* Action Settings */}
                <Stack spacing={3} sx={{ flex: 1 }}>
                  {/* Action Button Toggle */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.primary' }}>
                      {t('ACTION_BUTTON')}
                    </Typography>
                    <RadioGroup
                      value={actionButton}
                      onChange={(e) => setActionButton(e.target.value as 'hide' | 'display')}
                      sx={{ flexDirection: 'row', gap: 2 }}
                    >
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          flex: 1,
                          borderRadius: 1,
                          borderColor: actionButton === 'hide' ? 'primary.main' : 'divider',
                          bgcolor: actionButton === 'hide' ? 'primary.lighter' : 'transparent',
                          color: actionButton === 'hide' ? 'primary.main' : 'text.primary',
                        }}
                      >
                        <FormControlLabel
                          value="hide"
                          control={<Radio size="small" />}
                          label={
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {t('HIDE_BUTTON')}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                {t('NO_ACTION_BUTTON_DISPLAYED')}
                              </Typography>
                            </Box>
                          }
                          sx={{ m: 0, width: '100%' }}
                        />
                      </Paper>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          flex: 1,
                          borderRadius: 1,
                          borderColor: actionButton === 'display' ? 'primary.main' : 'divider',
                          bgcolor: actionButton === 'display' ? 'primary.lighter' : 'transparent',
                          color: actionButton === 'display' ? 'primary.main' : 'text.primary',
                        }}
                      >
                        <FormControlLabel
                          value="display"
                          control={<Radio size="small" />}
                          label={
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {t('DISPLAY_BUTTON')}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                {t('SHOW_ACTION_BUTTON_ON_VIDEO')}
                              </Typography>
                            </Box>
                          }
                          sx={{ m: 0, width: '100%' }}
                        />
                      </Paper>
                    </RadioGroup>
                  </Box>

                  {actionButton === 'display' && (
                    <Stack spacing={3}>
                      {/* Link URL */}
                      <Box>
                        <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.primary' }}>
                          {t('LINK_URL')}
                        </Typography>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="https://example.com"
                          value={linkUrl}
                          onChange={(e) => {
                            setLinkUrl(e.target.value);
                            setValue('linkUrl', e.target.value, {
                              shouldValidate: true,
                              shouldTouch: true,
                            });
                          }}
                          error={!!((isSubmitted || touchedFields.linkUrl) && errors.linkUrl)}
                          helperText={
                            isSubmitted || touchedFields.linkUrl
                              ? (errors.linkUrl?.message as string)
                              : ''
                          }
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Iconify
                                  icon="mdi:link"
                                  width={20}
                                  sx={{ color: 'text.secondary' }}
                                />
                              </InputAdornment>
                            ),
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 1,
                            },
                          }}
                        />
                      </Box>

                      {/* Button Label */}
                      <Box>
                        <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.primary' }}>
                          {t('BUTTON_LABEL')}
                        </Typography>
                        <RadioGroup
                          value={actionLabel}
                          onChange={(e) => setActionLabel(e.target.value)}
                        >
                          <Stack spacing={1}>
                            {actionLabels.map((item) => (
                              <Paper
                                key={item.value}
                                variant="outlined"
                                sx={{
                                  p: 1.5,
                                  borderRadius: 1,
                                  borderColor:
                                    actionLabel === item.value ? 'primary.main' : 'divider',
                                  bgcolor:
                                    actionLabel === item.value ? 'primary.lighter' : 'transparent',
                                  color:
                                    actionLabel === item.value ? 'primary.main' : 'text.primary',
                                }}
                              >
                                <FormControlLabel
                                  value={item.value}
                                  control={<Radio size="small" />}
                                  label={item.label}
                                  sx={{ m: 0 }}
                                />
                              </Paper>
                            ))}

                            {/* Custom Label */}
                            <Paper
                              variant="outlined"
                              sx={{
                                p: 1.5,
                                borderRadius: 1,
                                borderColor: actionLabel === 'custom' ? 'primary.main' : 'divider',
                                bgcolor:
                                  actionLabel === 'custom' ? 'primary.lighter' : 'transparent',
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                                <Radio
                                  size="small"
                                  checked={actionLabel === 'custom'}
                                  onChange={() => setActionLabel('custom')}
                                />
                                <Box sx={{ flex: 1 }}>
                                  <TextField
                                    fullWidth
                                    size="small"
                                    placeholder={t('ENTER_CUSTOM_LABEL')}
                                    value={customLabel}
                                    onChange={(e) => {
                                      setCustomLabel(e.target.value);
                                      setActionLabel('custom');
                                      setValue('customLabel', e.target.value, {
                                        shouldValidate: true,
                                        shouldTouch: true,
                                      });
                                    }}
                                    error={
                                      !!(
                                        (isSubmitted || touchedFields.customLabel) &&
                                        errors.customLabel
                                      )
                                    }
                                    helperText={
                                      isSubmitted || touchedFields.customLabel
                                        ? (errors.customLabel?.message as string)
                                        : ''
                                    }
                                    inputProps={{ maxLength: 20 }}
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        borderRadius: 1,
                                      },
                                    }}
                                  />
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      mt: 0.5,
                                    }}
                                  >
                                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                      {t('CREATE_YOUR_OWN_BUTTON_LABEL')}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                                      {customLabel.length}/20
                                    </Typography>
                                  </Box>
                                </Box>
                              </Box>
                            </Paper>
                          </Stack>
                        </RadioGroup>
                      </Box>
                    </Stack>
                  )}
                </Stack>
              </Box>
            </Stack>
          </Card>
        )}

        {/* Submit Button */}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, py: 1 }}>
          <Button variant="outlined" onClick={() => navigate(paths.setting.lineTemplate.root)}>
            {t('PREVIOUS')}
          </Button>
          <Button
            type="submit"
            disabled={isProcessing || isCreating || !isValid}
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

      {/* Modals */}
      <LineTemplateModal
        isOpen={isModalOpen}
        selectsize={setselectsize}
        onClose={() => setIsModalOpen(false)}
        onApply={handleTemplateApply}
      />

      <ImageUploadModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        numSections={numSections}
        size={selectsize}
        uploadedImages={uploadedImages}
        onImagesUpdate={handleImagesUpdate}
      />
    </>
  );
};

export default ImageVideoTemplateForm;
