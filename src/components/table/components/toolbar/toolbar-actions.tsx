import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type ToolbarActionsProps = {
  isShowCreateBtn: boolean;
  isCreate: boolean;
  actionhref: string;
  actionButtonLabel: string;
  actionButtonHandler: () => void;
  isDisableSync: boolean;
  secondaryActionButtonLabel?: string;
  secondaryActionButtonHandler?: () => void;
  isPrivacyPolicyUrls?: {
    message: string;
    links: { label: string; url: string }[];
  } | null;
};

// ----------------------------------------------------------------------

export function ToolbarActions({
  isShowCreateBtn,
  isCreate,
  actionhref,
  actionButtonLabel,
  actionButtonHandler,
  isDisableSync,
  secondaryActionButtonLabel,
  secondaryActionButtonHandler,
  isPrivacyPolicyUrls,
}: ToolbarActionsProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {isShowCreateBtn && isCreate && (
        <Button
          component={RouterLink}
          href={actionhref}
          variant="contained"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={actionButtonHandler}
          disabled={isDisableSync}
        >
          {actionButtonLabel}
        </Button>
      )}
      {secondaryActionButtonLabel && secondaryActionButtonHandler && (
        <Button
          variant="outlined"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={secondaryActionButtonHandler}
        >
          {secondaryActionButtonLabel}
        </Button>
      )}

      {isPrivacyPolicyUrls && isPrivacyPolicyUrls?.links?.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            ml: { xs: 0, sm: 2 },
          }}
        >
          <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
            {isPrivacyPolicyUrls.message ?? 'Please review the following policies:'}
          </Typography>
          {isPrivacyPolicyUrls.links.map((link, index) => (
            <Link
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
              sx={{ whiteSpace: 'nowrap' }}
            >
              {link.label}
              {index < isPrivacyPolicyUrls.links.length - 1 && <span>&nbsp;|&nbsp;</span>}
            </Link>
          ))}
        </Box>
      )}
    </Box>
  );
}
