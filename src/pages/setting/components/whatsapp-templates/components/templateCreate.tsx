import { useState } from 'react';

import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Paper,
  Grid,
  Divider,
  IconButton,
} from '@mui/material';

import WhatsAppTemplatePreview from './whatsAppTemplatePreview';

type TemplateButton = {
  type: 'URL' | 'PHONE_NUMBER' | 'QUICK_REPLY';
  text: string;
  url: string;
};

const categories = ['UTILITY', 'MARKETING', 'AUTHENTICATION'];
const languages = ['en_US', 'hi_IN', 'gu_IN', 'es_ES'];
const templateTypes = ['TEXT', 'MEDIA', 'CARD', 'CAROUSEL'];

export default function TemplateCreate() {
  const [template, setTemplate] = useState({
    type: 'TEXT',
    name: '',
    language: 'en_US',
    category: 'UTILITY',

    // text template
    header: '',
    body: '',
    footer: '',
    buttons: [{ type: 'URL', text: '', url: '' }],

    // variables
    variables: [''],

    // media
    mediaUrl: '',

    // card template
    card: {
      title: '',
      body: '',
      imageUrl: '',
      buttons: [{ type: 'URL', text: '', url: '' }],
    },

    // carousel template (multiple cards)
    carousel: [
      {
        title: '',
        body: '',
        imageUrl: '',
        buttons: [{ type: 'URL', text: '', url: '' }],
      },
    ],
  });

  const handleChange = (field: any, value: any) => {
    setTemplate((prev) => ({ ...prev, [field]: value }));
  };

  const handleButtonChange = (index: number, field: keyof TemplateButton, value: any) => {
    const updated = [...template.buttons];
    updated[index] = { ...updated[index], [field]: value } as TemplateButton;
    setTemplate((prev) => ({ ...prev, buttons: updated }));
  };

  const addButton = () => {
    setTemplate((prev) => ({
      ...prev,
      buttons: [...prev.buttons, { type: 'URL', text: '', url: '' }],
    }));
  };

  // variable handler
  const addVariable = () => {
    setTemplate((prev) => ({
      ...prev,
      variables: [...prev.variables, ''],
    }));
  };

  const updateVariable = (i: number, value: string) => {
    const updated = [...template.variables];
    updated[i] = value;
    setTemplate((prev) => ({ ...prev, variables: updated }));
  };

  // card button handler
  const addCardButton = (cardIndex: number) => {
    const updated = [...template.carousel];
    updated[cardIndex].buttons.push({ type: 'URL', text: '', url: '' });
    setTemplate((prev) => ({ ...prev, carousel: updated }));
  };

  const addCarouselCard = () => {
    setTemplate((prev) => ({
      ...prev,
      carousel: [
        ...prev.carousel,
        {
          title: '',
          body: '',
          imageUrl: '',
          buttons: [{ type: 'URL', text: '', url: '' }],
        },
      ],
    }));
  };

  const submitTemplate = async () => {
    // try {
    //   const res = await fetch('/api/templates/create', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(template),
    //   });

    //   await res.json();
    //   alert('Template submitted successfully!');
    // } catch (err) {
    //   alert('Error submitting template');
    // }
  };

  return (
    <Paper sx={{ p: 4, mt: 4 }}>
      <Typography variant="h5" mb={3}>
        Create WhatsApp Template
      </Typography>
      <Grid container>
        <Grid item xs={6}>
          <Grid container spacing={2}>
            {/* Template Type */}
            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Template Type"
                value={template.type}
                onChange={(e) => handleChange('type', e.target.value)}
              >
                {templateTypes.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Name */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Template Name"
                value={template.name}
                onChange={(e) => handleChange('name', e.target.value)}
              />
            </Grid>

            {/* Language & Category */}
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Language"
                value={template.language}
                onChange={(e) => handleChange('language', e.target.value)}
              >
                {languages.map((lang) => (
                  <MenuItem key={lang} value={lang}>
                    {lang}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Category"
                value={template.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* TEXT TEMPLATE UI */}
            {template.type === 'TEXT' && (
              <>
                {/* Header */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Header (optional)"
                    value={template.header}
                    onChange={(e) => handleChange('header', e.target.value)}
                  />
                </Grid>

                {/* Body */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    label="Body"
                    value={template.body}
                    onChange={(e) => handleChange('body', e.target.value)}
                    helperText="Use {{1}}, {{2}} for variables"
                  />
                </Grid>

                {/* Footer */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Footer (optional)"
                    value={template.footer}
                    onChange={(e) => handleChange('footer', e.target.value)}
                  />
                </Grid>

                {/* Variables */}
                <Grid item xs={12}>
                  <Typography variant="h6">Variables</Typography>
                  {template.variables.map((v, i) => (
                    <TextField
                      key={i}
                      fullWidth
                      label={`Variable {{${i + 1}}}`}
                      value={v}
                      onChange={(e) => updateVariable(i, e.target.value)}
                      sx={{ my: 1 }}
                    />
                  ))}
                  <Button onClick={addVariable}>+ Add Variable</Button>
                </Grid>

                {/* Buttons */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6">Buttons</Typography>
                </Grid>

                {template.buttons.map((btn, idx) => (
                  <Grid container spacing={2} key={idx} sx={{ mb: 2 }}>
                    <Grid item xs={4}>
                      <TextField
                        select
                        fullWidth
                        label="Button Type"
                        value={btn.type}
                        onChange={(e) => handleButtonChange(idx, 'type', e.target.value)}
                      >
                        <MenuItem value="URL">URL</MenuItem>
                        <MenuItem value="PHONE_NUMBER">Phone Number</MenuItem>
                        <MenuItem value="QUICK_REPLY">Quick Reply</MenuItem>
                      </TextField>
                    </Grid>

                    <Grid item xs={4}>
                      <TextField
                        fullWidth
                        label="Button Text"
                        value={btn.text}
                        onChange={(e) => handleButtonChange(idx, 'text', e.target.value)}
                      />
                    </Grid>

                    <Grid item xs={4}>
                      <TextField
                        fullWidth
                        label={btn.type === 'URL' ? 'URL' : 'Payload'}
                        value={btn.url}
                        onChange={(e) => handleButtonChange(idx, 'url', e.target.value)}
                      />
                    </Grid>
                  </Grid>
                ))}

                <Grid item xs={12}>
                  <Button variant="outlined" onClick={addButton}>
                    + Add Button
                  </Button>
                </Grid>
              </>
            )}

            {/* MEDIA TEMPLATE UI */}
            {template.type === 'MEDIA' && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Media URL (image/video/document)"
                  value={template.mediaUrl}
                  onChange={(e) => handleChange('mediaUrl', e.target.value)}
                />
              </Grid>
            )}

            {/* CARD TEMPLATE */}
            {template.type === 'CARD' && (
              <>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Card Title"
                    value={template.card.title}
                    onChange={(e) =>
                      handleChange('card', {
                        ...template.card,
                        title: e.target.value,
                      })
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Card Body"
                    value={template.card.body}
                    onChange={(e) =>
                      handleChange('card', {
                        ...template.card,
                        body: e.target.value,
                      })
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Card Image URL"
                    value={template.card.imageUrl}
                    onChange={(e) =>
                      handleChange('card', {
                        ...template.card,
                        imageUrl: e.target.value,
                      })
                    }
                  />
                </Grid>
              </>
            )}

            {/* CAROUSEL TEMPLATE */}
            {template.type === 'CAROUSEL' && (
              <>
                {template.carousel.map((card, cardIndex) => (
                  <Paper key={cardIndex} sx={{ p: 2, mb: 2, background: '#fafafa' }} elevation={1}>
                    <Typography variant="subtitle1">Card {cardIndex + 1}</Typography>

                    <TextField
                      fullWidth
                      label="Title"
                      sx={{ my: 1 }}
                      value={card.title}
                      onChange={(e) => {
                        const updated = [...template.carousel];
                        updated[cardIndex].title = e.target.value;
                        handleChange('carousel', updated);
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Body"
                      sx={{ my: 1 }}
                      value={card.body}
                      onChange={(e) => {
                        const updated = [...template.carousel];
                        updated[cardIndex].body = e.target.value;
                        handleChange('carousel', updated);
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Image URL"
                      sx={{ my: 1 }}
                      value={card.imageUrl}
                      onChange={(e) => {
                        const updated = [...template.carousel];
                        updated[cardIndex].imageUrl = e.target.value;
                        handleChange('carousel', updated);
                      }}
                    />

                    <Button onClick={() => addCardButton(cardIndex)}>+ Add Card Button</Button>
                  </Paper>
                ))}

                <Button variant="outlined" onClick={addCarouselCard}>
                  + Add Carousel Card
                </Button>
              </>
            )}

            <Grid item xs={12} mt={2}>
              <Button fullWidth variant="contained" size="large" onClick={submitTemplate}>
                Submit Template
              </Button>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={4}>
          {/* <WhatsAppTemplatePreview template={template} /> */}
        </Grid>
      </Grid>
    </Paper>
  );
}
