import { Icon } from '@iconify/react';

import {
  Box,
  Grid,
  Chip,
  Fade,
  Alert,
  alpha,
  Stack,
  Paper,
  Button,
  Select,
  Tooltip,
  Checkbox,
  MenuItem,
  useTheme,
  Collapse,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  FormControlLabel,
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

interface ErrorsState {
  tag?: string;
  header?: string;
  description?: string;
  action1Label?: string;
  action1Url?: string;
  action1Message?: string;
  action2Label?: string;
  action2Url?: string;
  action2Message?: string;
}

const COLORS = [
  { name: 'Slate', value: '#475569' },
  { name: 'White', value: '#ffffff' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
];

function CardTemplateForm({
  currentCard,
  currentCardIndex,
  isMobile,
  errors,
  updateCurrentCard,
  handleImageUpload,
  handleImageRemove,
  currentCombined,
  handleManualUpload,
  currentCardPublicImageUrl,
  generateForCard,
  handleTypeChange,
  touched = {},
  isSubmitted = false,
}: any) {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  const getDescription = (type: string) => {
    switch (type) {
      case 'Text':
        return t('TEXT_SENT_WHEN_TAPPED');
      case 'URL':
        return t('URL_THAT_OPENS_WHEN_TAPPED');
      default:
        return '';
    }
  };

  const getErrorMessage = (error: any) => {
    if (!error) return '';
    return typeof error === 'string' ? error : error.message;
  };

  const renderActionField = (isAction1: boolean) => {
    const prefix = isAction1 ? 'action1' : 'action2';
    const type = (currentCard as any)[`${prefix}Type`];
    const message = (currentCard as any)[`${prefix}Message`];
    const url = (currentCard as any)[`${prefix}Url`];
    const messageError = (errors as any)[`${prefix}Message`];
    const urlError = (errors as any)[`${prefix}Url`];
    const isMultiline = type === 'Text';
    const maxLength = isMultiline ? 300 : 1000;
    const fieldValue = isMultiline ? message : url;
    const fieldName = isMultiline ? `${prefix}Message` : `${prefix}Url`;
    // Error condition: (submitted OR touched) AND has error
    const showError =
      (isSubmitted || (touched as any)[fieldName]) && (isMultiline ? messageError : urlError);
    const fieldError = isMultiline ? messageError : urlError;

    return (
      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" sx={{ mb: 0.5, display: 'block', color: 'text.secondary' }}>
          {getDescription(type)}
        </Typography>
        <Box sx={{ position: 'relative' }}>
          <TextField
            fullWidth
            multiline={isMultiline}
            rows={isMultiline ? 3 : 1}
            value={fieldValue}
            onChange={(e) => updateCurrentCard(fieldName as keyof CardData, e.target.value)}
            placeholder={isMultiline ? t('ENTER_TEXT') : 'https://example.com'}
            error={!!showError}
            helperText={showError ? getErrorMessage(fieldError) : ''}
            inputProps={{ maxLength }}
            size="small"
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: '14px',
                bgcolor: 'background.paper',
              },
            }}
          />
          <Typography
            variant="caption"
            sx={{
              mt: 0.5,
              display: 'block',
              textAlign: 'right',
              color: fieldValue.length > maxLength ? 'error.main' : 'text.secondary',
            }}
          >
            {fieldValue.length}/{maxLength}
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={{ px: isMobile ? 0 : 1, py: 0 }}>
      {/* Current Card Indicator */}
      <Paper
        elevation={0}
        sx={{
          mb: 2,
          p: 2,
          bgcolor: alpha(theme.palette.primary.main, 0.04),
          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
          borderLeft: `4px solid ${theme.palette.primary.main}`,
          borderRadius: 1,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.25 }}>
              <Icon icon="mdi:pencil-circle" width={18} color={theme.palette.primary.main} />
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {t('CARDS')} {currentCardIndex + 1} {t('SETTINGS')}
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {currentCard.header || t('UNTITLED_CARD')}
            </Typography>
          </Box>
          <Chip
            label={`${currentCardIndex + 1}/${currentCardIndex + 1}`}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 600, fontSize: '0.75rem' }}
          />
        </Stack>
      </Paper>

      {/* Form Sections */}
      <Stack spacing={2}>
        {/* Tag Section */}
        <Paper
          elevation={0}
          sx={{ p: 2, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t('TAG')}
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={currentCard.tagEnabled}
                  onChange={(e) => updateCurrentCard('tagEnabled', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="caption">{t('ENABLE')}</Typography>}
            />
          </Stack>
          <Collapse in={currentCard.tagEnabled}>
            <Box>
              <TextField
                fullWidth
                value={currentCard.tag}
                onChange={(e) => updateCurrentCard('tag', e.target.value)}
                placeholder={t('TAG_TEXT')}
                error={!!((isSubmitted || touched.tag) && errors.tag)}
                helperText={isSubmitted || touched.tag ? getErrorMessage(errors.tag) : ''}
                size="small"
                sx={{ fontSize: '14px' }}
              />
              <Typography
                variant="caption"
                sx={{
                  mt: 0.5,
                  display: 'block',
                  textAlign: 'right',
                  color: currentCard.tag.length > 12 ? 'error.main' : 'text.secondary',
                }}
              >
                {currentCard.tag.length}/12
              </Typography>
            </Box>
          </Collapse>
        </Paper>

        {/* Color Picker */}
        <Paper
          elevation={0}
          sx={{ p: 2, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
            {t('CARD_COLOR')}
          </Typography>
          <Grid container spacing={1}>
            {COLORS.map((color) => (
              <Grid item xs={0.75} sm={0.75} key={color.value}>
                <Tooltip title={color.name}>
                  <Box
                    onClick={() => updateCurrentCard('color', color.value)}
                    sx={{
                      aspectRatio: '1',
                      borderRadius: 1,
                      bgcolor: color.value,
                      cursor: 'pointer',
                      border:
                        currentCard.color === color.value
                          ? `3px solid ${theme.palette.primary.main}`
                          : `1px solid ${theme.palette.divider}`,
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'scale(1.05)' },
                    }}
                  />
                </Tooltip>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Images Section */}
        <Paper
          elevation={0}
          sx={{ p: 2, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
            {t('IMAGES')}
          </Typography>
          {(isSubmitted || touched.images) && errors.images && (
            <Typography variant="caption" color="error" sx={{ mb: 1, display: 'block' }}>
              {getErrorMessage(errors.images)}
            </Typography>
          )}
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" sx={{ mb: 1, display: 'block', color: 'text.secondary' }}>
              {t('NUMBER_OF_IMAGES')}:
            </Typography>
            <Select
              key={currentCard.id}
              value={currentCard.imageCount}
              onChange={(e) => {
                const count = Number(e.target.value);
                const newImages = Array(count)
                  .fill('')
                  .map((_, i) => currentCard.images?.[i] || String.fromCharCode(65 + i));
                updateCurrentCard('imageCount', count);
                updateCurrentCard('images', newImages);
              }}
              fullWidth
              size="small"
              sx={{ fontSize: '14px' }}
            >
              {[1, 2, 3, 4].map((num) => (
                <MenuItem key={num} value={num} sx={{ fontSize: '14px' }}>
                  {num} {t('IMAGE')}
                  {num > 1 ? 's' : ''}
                </MenuItem>
              ))}
            </Select>
          </Box>
          <Grid container spacing={1} sx={{ mb: 2 }}>
            {Array.from({ length: currentCard.imageCount }).map((_, index) => (
              <Grid item xs={6} sm={4} md={3} key={index}>
                <Box sx={{ position: 'relative' }}>
                  <Box
                    component="label"
                    sx={{
                      width: '100%',
                      aspectRatio: '1',
                      borderRadius: 1,
                      cursor: 'pointer',
                      border: `1px dashed ${theme.palette.divider}`,
                      bgcolor: 'background.paper',
                      overflow: 'hidden',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(index, e.target.files?.[0])}
                      style={{ display: 'none' }}
                    />
                    {currentCard.images?.[index]?.startsWith('data:image') ? (
                      <img
                        src={currentCard.images[index]}
                        alt={`Image ${index + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                        {currentCard.images?.[index] || String.fromCharCode(65 + index)}
                      </Typography>
                    )}
                  </Box>
                  <Chip
                    label={`${String.fromCharCode(65 + index)}`}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: -6,
                      left: -6,
                      bgcolor: 'primary.main',
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: '0.7rem',
                    }}
                  />
                  {currentCard.images?.[index]?.startsWith('data:image') && (
                    <IconButton
                      size="small"
                      onClick={() => handleImageRemove(index)}
                      sx={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        bgcolor: 'error.main',
                        color: 'white',
                        width: 20,
                        height: 20,
                        '&:hover': { bgcolor: 'error.dark' },
                      }}
                    >
                      <Icon icon="mdi:close" width={12} />
                    </IconButton>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Combined Image */}
        <Paper
          elevation={0}
          sx={{ p: 2, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
            {t('COMBINED_IMAGE')}
          </Typography>
          {currentCombined ? (
            <>
              <Box
                sx={{
                  width: '100%',
                  height: 120,
                  borderRadius: 1,
                  overflow: 'hidden',
                  border: `1px solid ${theme.palette.divider}`,
                  mb: 2,
                }}
              >
                <img
                  src={currentCombined}
                  alt="Combined"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Box>
              <Button
                variant="contained"
                fullWidth
                onClick={handleManualUpload}
                disabled={!!currentCardPublicImageUrl}
                startIcon={<Icon icon="mdi:cloud-upload" />}
                size="small"
                sx={{ fontSize: '0.875rem' }}
              >
                {currentCardPublicImageUrl ? t('UPLOADED') : t('UPLOAD_TO_CLOUD')}
              </Button>
              {currentCardPublicImageUrl && (
                <Fade in>
                  <Alert
                    severity="success"
                    sx={{ mt: 1, borderRadius: 1, py: 0.5 }}
                    icon={<Icon icon="mdi:check-circle" />}
                  >
                    <Typography variant="caption">{t('UPLOADED_EXCLAMATION')}</Typography>
                  </Alert>
                </Fade>
              )}
            </>
          ) : (
            <Alert
              severity="warning"
              sx={{ borderRadius: 1, py: 0.5 }}
              icon={<Icon icon="mdi:alert-circle" />}
            >
              <Typography variant="caption">
                {t('UPLOAD_IMAGES_INSTRUCTION', {
                  count: currentCard.imageCount,
                  plural: currentCard.imageCount > 1 ? t('PLURAL') : '',
                })}
              </Typography>
            </Alert>
          )}
        </Paper>

        {/* Header */}
        <Paper
          elevation={0}
          sx={{ p: 2, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
            {t('HEADER')}
          </Typography>
          <Box>
            <TextField
              fullWidth
              value={currentCard.header}
              onChange={(e) => updateCurrentCard('header', e.target.value)}
              placeholder={t('CARD_TITLE_PLACEHOLDER')}
              error={!!((isSubmitted || touched.header) && errors.header)}
              helperText={isSubmitted || touched.header ? getErrorMessage(errors.header) : ''}
              size="small"
              sx={{ fontSize: '14px' }}
            />
            <Typography
              variant="caption"
              sx={{
                mt: 0.5,
                display: 'block',
                textAlign: 'right',
                color: currentCard.header.length > 20 ? 'error.main' : 'text.secondary',
              }}
            >
              {currentCard.header.length}/20
            </Typography>
          </Box>
        </Paper>

        {/* Description */}
        <Paper
          elevation={0}
          sx={{ p: 1, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 0.5 }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t('DESCRIPTION')}
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={currentCard.descriptionEnabled}
                  onChange={(e) => updateCurrentCard('descriptionEnabled', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="caption">{t('ENABLE')}</Typography>}
            />
          </Stack>
          <Collapse in={currentCard.descriptionEnabled}>
            <TextField
              fullWidth
              multiline
              rows={3}
              value={currentCard.description}
              onChange={(e) => updateCurrentCard('description', e.target.value)}
              placeholder="Description"
              error={!!((isSubmitted || touched.description) && errors.description)}
              helperText={
                isSubmitted || touched.description ? getErrorMessage(errors.description) : ''
              }
              size="small"
              sx={{ fontSize: '14px' }}
            />
            <Typography
              variant="caption"
              sx={{
                mt: 0.5,
                display: 'block',
                textAlign: 'right',
                color: currentCard.description.length > 60 ? 'error.main' : 'text.secondary',
              }}
            >
              {currentCard.description.length}/60
            </Typography>
          </Collapse>
        </Paper>

        {/* Price */}
        <Paper
          elevation={0}
          sx={{ p: 1, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 0.5 }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t('PRICE')}
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={currentCard.priceEnabled}
                  onChange={(e) => updateCurrentCard('priceEnabled', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="caption">{t('ENABLE')}</Typography>}
            />
          </Stack>
          <Collapse in={currentCard.priceEnabled}>
            <Box>
              <TextField
                fullWidth
                value={currentCard.priceValue}
                onChange={(e) => {
                  const value = e.target.value;
                  const numeric = value.replace(/[^0-9.]/g, '');
                  if (numeric.length <= 15) {
                    updateCurrentCard('priceValue', numeric);
                  }
                }}
                placeholder="0.00"
                size="small"
                InputProps={{
                  startAdornment: <InputAdornment position="start">¥</InputAdornment>,
                }}
                sx={{ fontSize: '14px' }}
              />
            </Box>
          </Collapse>
        </Paper>

        {/* Primary Action */}
        <Paper
          elevation={0}
          sx={{ p: 1, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 0.5 }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t('PRIMARY_ACTION')}
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={currentCard.action1Enabled}
                  onChange={(e) => updateCurrentCard('action1Enabled', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="caption">{t('ENABLE')}</Typography>}
            />
          </Stack>
          <Collapse in={currentCard.action1Enabled}>
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" sx={{ mb: 1, display: 'block', fontWeight: 500 }}>
                  {t('BUTTON_TEXT')}
                </Typography>
                <Box>
                  <TextField
                    fullWidth
                    value={currentCard.action1Label}
                    onChange={(e) => updateCurrentCard('action1Label', e.target.value)}
                    placeholder={t('BUTTON_TEXT_PLACEHOLDER')}
                    error={!!((isSubmitted || touched.action1Label) && errors.action1Label)}
                    helperText={
                      isSubmitted || touched.action1Label
                        ? getErrorMessage(errors.action1Label)
                        : ''
                    }
                    size="small"
                    inputProps={{ maxLength: 20 }}
                    sx={{ fontSize: '14px' }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      mt: 0.5,
                      display: 'block',
                      textAlign: 'right',
                      color: currentCard.action1Label.length > 20 ? 'error.main' : 'text.secondary',
                    }}
                  >
                    {currentCard.action1Label.length}/20
                  </Typography>
                </Box>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ mb: 1, display: 'block', fontWeight: 500 }}>
                  {t('ACTION_TYPE')}
                </Typography>
                <Select
                  value={currentCard.action1Type}
                  onChange={handleTypeChange(true)}
                  fullWidth
                  size="small"
                  sx={{ fontSize: '14px' }}
                >
                  <MenuItem value="Text" sx={{ fontSize: '14px' }}>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Icon icon="mdi:message-text" width={16} />
                      <span>{t('SEND_TEXT')}</span>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="URL" sx={{ fontSize: '14px' }}>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Icon icon="mdi:link" width={16} />
                      <span>{t('OPEN_URL')}</span>
                    </Stack>
                  </MenuItem>
                </Select>
              </Box>
              {['Text', 'URL'].includes(currentCard.action1Type) && renderActionField(true)}
            </Stack>
          </Collapse>
        </Paper>

        {/* Secondary Action */}
        <Paper
          elevation={0}
          sx={{ p: 1, borderRadius: 1, border: `1px solid ${theme.palette.divider}` }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 0.5 }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t('SECONDARY_ACTION')}
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={currentCard.action2Enabled}
                  onChange={(e) => updateCurrentCard('action2Enabled', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="caption">{t('ENABLE')}</Typography>}
            />
          </Stack>
          <Collapse in={currentCard.action2Enabled}>
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" sx={{ mb: 1, display: 'block', fontWeight: 500 }}>
                  {t('BUTTON_TEXT')}
                </Typography>
                <Box>
                  <TextField
                    fullWidth
                    value={currentCard.action2Label}
                    onChange={(e) => updateCurrentCard('action2Label', e.target.value)}
                    placeholder={t('BUTTON_TEXT_PLACEHOLDER')}
                    error={!!((isSubmitted || touched.action2Label) && errors.action2Label)}
                    helperText={
                      isSubmitted || touched.action2Label
                        ? getErrorMessage(errors.action2Label)
                        : ''
                    }
                    size="small"
                    inputProps={{ maxLength: 20 }}
                    sx={{ fontSize: '14px' }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      mt: 0.5,
                      display: 'block',
                      textAlign: 'right',
                      color: currentCard.action2Label.length > 20 ? 'error.main' : 'text.secondary',
                    }}
                  >
                    {currentCard.action2Label.length}/20
                  </Typography>
                </Box>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ mb: 1, display: 'block', fontWeight: 500 }}>
                  {t('ACTION_TYPE')}
                </Typography>
                <Select
                  value={currentCard.action2Type}
                  onChange={handleTypeChange(false)}
                  fullWidth
                  size="small"
                  sx={{ fontSize: '14px' }}
                >
                  <MenuItem value="Text" sx={{ fontSize: '14px' }}>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Icon icon="mdi:message-text" width={16} />
                      <span>{t('SEND_TEXT')}</span>
                    </Stack>
                  </MenuItem>
                  <MenuItem value="URL" sx={{ fontSize: '14px' }}>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Icon icon="mdi:link" width={16} />
                      <span>{t('OPEN_URL')}</span>
                    </Stack>
                  </MenuItem>
                </Select>
              </Box>
              {['Text', 'URL'].includes(currentCard.action2Type) && renderActionField(false)}
            </Stack>
          </Collapse>
        </Paper>
      </Stack>
    </Box>
  );
}

export default CardTemplateForm;
