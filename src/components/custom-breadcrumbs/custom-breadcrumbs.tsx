// src\components\custom-breadcrumbs\custom-breadcrumbs.tsx

import type { Theme, SxProps } from '@mui/material/styles';
import type { BreadcrumbsProps } from '@mui/material/Breadcrumbs';

import { Tooltip, Typography } from '@mui/material';
import Breadcrumbs from '@mui/material/Breadcrumbs';

import { BackLink } from './back-link';
import { MoreLinks } from './more-links';
import { iconifyClasses } from '../iconify';
import { BreadcrumbsLink } from './breadcrumb-link';
import {
  BreadcrumbsRoot,
  BreadcrumbsHeading,
  BreadcrumbsContent,
  BreadcrumbsContainer,
  BreadcrumbsSeparator,
} from './styles';

import type { MoreLinksProps } from './more-links';
import type { BreadcrumbsLinkProps } from './breadcrumb-link';

// ----------------------------------------------------------------------

export type CustomBreadcrumbsSlotProps = {
  breadcrumbs: BreadcrumbsProps;
  moreLinks: Omit<MoreLinksProps, 'links'>;
  heading: React.ComponentProps<typeof BreadcrumbsHeading>;
  content: React.ComponentProps<typeof BreadcrumbsContent>;
  container: React.ComponentProps<typeof BreadcrumbsContainer>;
};

export type CustomBreadcrumbsSlots = {
  breadcrumbs?: React.ReactNode;
};

export type CustomBreadcrumbsProps = React.ComponentProps<'div'> & {
  sx?: SxProps<Theme>;
  heading?: string;
  activeLast?: boolean;
  backHref?: string;
  action?: React.ReactNode;
  links?: BreadcrumbsLinkProps[];
  moreLinks?: MoreLinksProps['links'];
  slots?: CustomBreadcrumbsSlots;
  slotProps?: Partial<CustomBreadcrumbsSlotProps>;
};

export function CustomBreadcrumbs({
  sx,
  action,
  backHref,
  heading,
  slots = {},
  links = [],
  moreLinks = [],
  slotProps = {},
  activeLast = false,
  ...other
}: CustomBreadcrumbsProps) {
  const lastLink = links[links.length - 1]?.name;

  const renderHeading = () => (
    <BreadcrumbsHeading {...slotProps?.heading}>
      {backHref ? <BackLink href={backHref} label={heading} /> : heading}
    </BreadcrumbsHeading>
  );

  const getShortName = (name: any) => {
    if (!name) return '-';
    return name.length > 30 ? name.slice(0, 30) + '...' : name;
  };

  const renderLinks = () =>
    slots?.breadcrumbs ?? (
      <Breadcrumbs
        sx={{
          '& .MuiBreadcrumbs-li': {
            div: {
              marginBottom: 0, // 💥 Remove bottom margin
            },
          },
        }}
        separator={<BreadcrumbsSeparator />}
        {...slotProps?.breadcrumbs}
      >
        {links.map((link, index) => {
          const isFirst = index === 0;

          return (
            <BreadcrumbsLink
              key={link.name ?? index}
              icon={link.icon}
              href={link.href}
              name={
                <Tooltip title={link?.name || '-'}>
                  <Typography variant="h5" fontWeight={700} gutterBottom noWrap>
                    {getShortName(link?.name)}
                  </Typography>
                </Tooltip>
              }
              disabled={(link.name === lastLink && !activeLast) || link?.disabled}
              sx={[
                // 👉 Base styles (always applied)
                (theme) => ({
                  verticalAlign: 'middle',
                  [`& .${iconifyClasses.root}`]: {
                    verticalAlign: 'inherit',
                    transform: 'translateY(-2px)',
                    ml: { xs: '-14px', md: '-18px' },
                    transition: theme.transitions.create(['opacity'], {
                      duration: theme.transitions.duration.shorter,
                      easing: theme.transitions.easing.sharp,
                    }),
                  },
                  '&:hover': {
                    [`& .${iconifyClasses.root}`]: { opacity: 0.48 },
                  },
                }),

                // 👉 Apply h6 style only if it's the first link
                isFirst &&
                ((theme) => ({
                  ...theme.typography.h6, // ← YOUR REQUEST
                })),

                // 👉 Any sx passed from props
                ...(Array.isArray(sx) ? sx : [sx]),
              ]}
              {...link}
            />
          );
        })}
      </Breadcrumbs>
    );

  const renderMoreLinks = () => <MoreLinks links={moreLinks} {...slotProps?.moreLinks} />;

  return (
    <BreadcrumbsRoot sx={sx} {...other}>
      <BreadcrumbsContainer {...slotProps?.container}>
        <BreadcrumbsContent {...slotProps?.content}>
          {/* {(heading || backHref) && renderHeading()} */}
          {(!!links.length || slots?.breadcrumbs) && renderLinks()}
        </BreadcrumbsContent>
        {action}
      </BreadcrumbsContainer>

      {!!moreLinks?.length && renderMoreLinks()}
    </BreadcrumbsRoot>
  );
}
