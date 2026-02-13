import React from 'react';

import { Card, CardMedia, CardContent, Typography, Button, Stack, Box } from '@mui/material';

type LineTemplateProps = {
  templateData: any; // You can type this better if you want strict types
};

const LineTemplatePreview: React.FC<LineTemplateProps> = ({ templateData }) => {
  const { components } = templateData || {};
  const template = components?.template;

  if (!template) return null;

  return (
    <Card
      sx={{
        width: 320,
        borderRadius: 3,
        boxShadow: 3,
        overflow: 'hidden',
        bgcolor: 'background.paper',
      }}
    >
      {/* Thumbnail */}
      {template.thumbnailImageUrl && (
        <CardMedia
          component="img"
          height="180"
          image={template.thumbnailImageUrl}
          alt={template.altText || template.title}
        />
      )}

      {/* Content */}
      <CardContent>
        {/* Title */}
        <Typography variant="h6" fontWeight={600} gutterBottom sx={{ color: 'text.primary' }}>
          {template.title}
        </Typography>

        {/* Text */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
          {template.text}
        </Typography>

        {/* Buttons */}
        <Stack spacing={1.2}>
          {template.actions?.map((action: any, index: number) => (
            <Button
              key={index}
              variant="contained"
              color={action.type === 'uri' ? 'primary' : 'secondary'}
              href={action.type === 'uri' ? action.uri : undefined}
              onClick={
                action.type === 'message' ? () => alert(`Message: ${action.text}`) : undefined
              }
              fullWidth
              sx={{
                textTransform: 'none',
                borderRadius: 2,
              }}
            >
              {action.label}
            </Button>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default LineTemplatePreview;
