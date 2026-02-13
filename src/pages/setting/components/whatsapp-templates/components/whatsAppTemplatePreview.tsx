import { Paper, Typography, Box, Divider, Chip } from '@mui/material';

type TemplateButton = {
  type: 'URL' | 'PHONE_NUMBER' | 'QUICK_REPLY';
  text: string;
  url: string;
};

type CardItem = {
  title: string;
  body: string;
  imageUrl: string;
  buttons: TemplateButton[];
};

type TemplateType = 'TEXT' | 'MEDIA' | 'CARD' | 'CAROUSEL';

interface Template {
  type: TemplateType;
  name: string;
  language: string;
  category: string;

  header?: string;
  body?: string;
  footer?: string;

  buttons?: TemplateButton[];
  variables?: string[];

  mediaUrl?: string;

  card?: CardItem;
  carousel?: CardItem[];
}

interface Props {
  template: Template;
}

export default function WhatsAppTemplatePreview({ template }: Props) {
  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        mt: 4,
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#1c2c35' : '#e5ddd5'),
        borderRadius: 3,
        maxWidth: 380,
        mx: 'auto',
      }}
    >
      <Typography variant="subtitle2" align="center" color="text.secondary">
        WhatsApp Preview
      </Typography>

      <Divider sx={{ my: 2 }} />

      {/* HEADER */}
      {template.header && (
        <Typography sx={{ fontWeight: 'bold', mb: 1, whiteSpace: 'pre-line' }}>
          {template.header}
        </Typography>
      )}

      {/* BODY */}
      {template.body && (
        <Typography sx={{ mb: 2, whiteSpace: 'pre-line' }}>{template.body}</Typography>
      )}

      {/* FOOTER */}
      {template.footer && (
        <Typography variant="caption" color="text.secondary">
          {template.footer}
        </Typography>
      )}

      {/* TEXT TEMPLATE BUTTONS */}
      {template.type === 'TEXT' && template.buttons && template.buttons.length > 0 && (
        <Box sx={{ mt: 2 }}>
          {template.buttons.map((btn, i) => (
            <Chip
              key={i}
              label={btn.text || 'Button'}
              variant="outlined"
              sx={{
                display: 'block',
                width: '100%',
                my: 0.5,
                borderRadius: 2,
                textAlign: 'center',
                bgcolor: 'background.paper',
              }}
            />
          ))}
        </Box>
      )}

      {/* MEDIA PREVIEW */}
      {template.type === 'MEDIA' && template.mediaUrl && (
        <Box
          component="img"
          src={template.mediaUrl}
          sx={{
            width: '100%',
            height: 180,
            objectFit: 'cover',
            borderRadius: 2,
            mt: 2,
          }}
        />
      )}

      {/* CARD PREVIEW */}
      {template.type === 'CARD' && template.card && (
        <Paper sx={{ p: 2, mt: 2, borderRadius: 2 }}>
          {template.card.imageUrl && (
            <Box
              component="img"
              src={template.card.imageUrl}
              sx={{
                width: '100%',
                borderRadius: 2,
                mb: 1,
                height: 150,
                objectFit: 'cover',
              }}
            />
          )}

          <Typography fontWeight="bold">{template.card.title}</Typography>
          <Typography sx={{ mb: 1 }}>{template.card.body}</Typography>

          {template.card.buttons?.map((btn, i) => (
            <Chip key={i} label={btn.text} variant="outlined" sx={{ width: '100%', my: 0.5 }} />
          ))}
        </Paper>
      )}

      {/* CAROUSEL PREVIEW */}
      {template.type === 'CAROUSEL' && template.carousel && (
        <Box sx={{ mt: 2 }}>
          {template.carousel.map((card, idx) => (
            <Paper key={idx} sx={{ p: 2, mb: 2, borderRadius: 2, bgcolor: 'background.paper' }}>
              {card.imageUrl && (
                <Box
                  component="img"
                  src={card.imageUrl}
                  sx={{
                    width: '100%',
                    height: 150,
                    objectFit: 'cover',
                    borderRadius: 2,
                    mb: 1,
                  }}
                />
              )}

              <Typography fontWeight="bold">{card.title}</Typography>
              <Typography>{card.body}</Typography>

              {card.buttons?.map((btn, i) => (
                <Chip key={i} label={btn.text} variant="outlined" sx={{ width: '100%', my: 0.5 }} />
              ))}
            </Paper>
          ))}
        </Box>
      )}
    </Paper>
  );
}
