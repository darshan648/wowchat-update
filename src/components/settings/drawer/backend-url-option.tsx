import { useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { getBackendUrl, setBackendUrl, shouldShowBackendUrl } from 'src/utils/backend-url';

export function BackendUrlOption() {
  const [url, setUrl] = useState(getBackendUrl());

  if (!shouldShowBackendUrl()) {
    return null;
  }

  const handleSave = () => {
    setBackendUrl(url);
  };

  return (
    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        Backend URL
      </Typography>
      <TextField
        fullWidth
        size="small"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter backend URL"
        sx={{ mb: 1 }}
      />
      <Button variant="contained" size="small" onClick={handleSave} fullWidth>
        Save & Reload
      </Button>
    </Box>
  );
}
