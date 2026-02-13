import type { Breakpoint } from '@mui/material/styles';

import { merge } from 'es-toolkit';
import { keyframes } from '@emotion/react';

// MUI Components
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

// Custom Components
import { AuthCenteredContent } from './content';
import { MainSection } from '../core/main-section';
import { LayoutSection } from '../core/layout-section';
import { HeaderSection } from '../core/header-section';
import { LanguagePopover } from '../components/language-popover';

import type { AuthCenteredContentProps } from './content';
import type { MainSectionProps } from '../core/main-section';
import type { HeaderSectionProps } from '../core/header-section';
import type { LayoutSectionProps } from '../core/layout-section';

// ----------------------------------------------------------------------

// Floating animation
const float = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
`;

const glow = keyframes`
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
`;

const slideInLeft = keyframes`
  from { transform: translateX(-50px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const slideInRight = keyframes`
  from { transform: translateX(50px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

type LayoutBaseProps = Pick<LayoutSectionProps, 'sx' | 'children' | 'cssVars'>;

export type AuthCenteredLayoutProps = LayoutBaseProps & {
  layoutQuery?: Breakpoint;
  blueTheme?: {
    primaryColor?: string;
    secondaryColor?: string;
    gradientIntensity?: number;
  };
  brand?: {
    logo?: React.ReactNode;
    name?: string;
    slogan?: string;
    features?: string[];
  };
  slotProps?: {
    header?: HeaderSectionProps;
    main?: MainSectionProps;
    content?: AuthCenteredContentProps;
  };
};

export function AuthCenteredLayout({
  sx,
  cssVars,
  children,
  slotProps,
  layoutQuery = 'md',
  blueTheme = {
    primaryColor: '#1976d2',
    secondaryColor: '#42a5f5',
    gradientIntensity: 0.1,
  },
  brand = {
    name: 'WowChat',
    slogan: 'Transform your business with our platform',
    features: ['Secure & Reliable', '24/7 Support', 'Easy Integration', 'Scalable Solutions'],
    logo: `${CONFIG.assetsDir}/logo/mini_screen_logo.png`,
  },
}: AuthCenteredLayoutProps) {
  const theme = useTheme();
  const { t } = useTranslate('translation');
  // Merge blue theme with MUI theme
  const blueThemeStyles = {
    primary: blueTheme.primaryColor || theme.palette.primary.main,
    secondary: blueTheme.secondaryColor || theme.palette.primary.light,
    intensity: blueTheme.gradientIntensity || 0.1,
  };

  const renderHeader = () => {
    const headerSlotProps: HeaderSectionProps['slotProps'] = {
      container: {
        maxWidth: false,
        sx: {
          background: 'transparent',
          backdropFilter: 'none',
          borderBottom: 'none',
        },
      },
    };

    const headerSlots: HeaderSectionProps['slots'] = {
      topArea: (
        <Alert severity="info" sx={{ display: 'none', borderRadius: 0 }}>
          This is an info Alert.
        </Alert>
      ),
      leftArea: (
        <>
          {/** @slot Logo */}
          {/* <Logo isSingle={false} /> */}
        </>
      ),
      rightArea: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
          <LanguagePopover
            data={[
              { value: 'en', label: 'English', countryCode: 'GB' },
              // { value: 'ar', label: 'Arabic', countryCode: 'SA' },
              { value: 'th', label: 'Thai', countryCode: 'TH' },
              { value: 'he', label: 'Hebrew', countryCode: 'IL' },
            ]}
          />
        </Box>
      ),
    };

    return (
      <HeaderSection
        disableElevation
        layoutQuery={layoutQuery}
        {...slotProps?.header}
        slots={{ ...headerSlots, ...slotProps?.header?.slots }}
        slotProps={merge(headerSlotProps, slotProps?.header?.slotProps ?? {})}
        sx={[
          { position: { [layoutQuery]: 'fixed' } },
          ...(Array.isArray(slotProps?.header?.sx)
            ? (slotProps?.header?.sx ?? [])
            : [slotProps?.header?.sx]),
          { background: 'transparent', backdropFilter: 'none', borderBottom: 'none' },
        ]}
      />
    );
  };

  const renderFooter = () => (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        textAlign: 'center',
        color: 'text.secondary',
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        background: alpha(theme.palette.background.paper, 0.8),
        backdropFilter: 'blur(10px)',
      }}
    >
      <Typography variant="caption" sx={{ opacity: 0.8 }}>
        © {new Date().getFullYear()} {brand.name}. All rights reserved.
      </Typography>
    </Box>
  );

  const renderLeftSide = () => (
    <Box
      sx={{
        flex: 6, // 70% width
        display: { xs: 'none', [layoutQuery]: 'flex' },
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(135deg, 
        ${alpha(blueThemeStyles.primary, 0.15)} 0%, 
        ${alpha(blueThemeStyles.secondary, 0.1)} 50%,
        ${alpha('#87CEEB', 0.05)} 100%
      )`,
        p: { md: 6, lg: 8 },
        animation: `${slideInLeft} 0.8s ease-out`,
      }}
    >
      {/* Background bubbles */}
      <Box
        sx={{
          position: 'absolute',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha(blueThemeStyles.primary, 0.1)} 0%, transparent 70%)`,
          top: '-10%',
          right: '-10%',
          animation: `${float} 20s infinite ease-in-out`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          width: 300,
          height: 300,
          borderRadius: '30%',
          background: `radial-gradient(circle, ${alpha(blueThemeStyles.secondary, 0.1)} 0%, transparent 70%)`,
          bottom: '-15%',
          left: '-10%',
          animation: `${float} 25s infinite ease-in-out reverse`,
        }}
      />

      {/* Brand Content */}
      <Box sx={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: 520 }}>
        <Box sx={{ mb: 3 }}>
          <img
            alt="WowChat Logo"
            src={`${CONFIG.assetsDir}/logo/company_logo_light.png`}
            style={{ width: '45%', height: 'auto' }}
          />
        </Box>

        {/* Main Heading */}
        <Typography
          variant="h2"
          sx={{
            fontWeight: 'bold',
            mb: 2,
            background: theme.palette.primary.main,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {t('WELCOME_TO_WOWCHAT')}
        </Typography>

        {/* Subheading */}
        <Typography
          variant="h5"
          sx={{
            color: 'text.secondary',
            mb: 4,
            fontWeight: 400,
            lineHeight: 1.6,
          }}
        >
          {t('OMNI_CHANNEL_PLATFORM')}
        </Typography>

        {/* Feature List */}
        <Box sx={{ textAlign: 'left', maxWidth: 460, margin: '0 auto' }}>
          {[
            t('UNIFIED_INBOX_FEATURE'),
            t('REAL_TIME_NOTIFICATIONS_FEATURE'),
            t('TEAM_COLLABORATION_FEATURE'),
            t('POWERFUL_AUTOMATIONS_FEATURE'),
            t('ENTERPRISE_SECURITY_FEATURE'),
          ].map((feature, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: theme.palette.primary.main,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 2,
                  flexShrink: 0,
                }}
              >
                <Typography variant="caption" sx={{ color: 'white', fontWeight: 'bold' }}>
                  ✓
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
                {feature}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );

  const renderRightSide = () => (
    <Box
      sx={{
        flex: 4, // 30% width
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        position: 'relative',
        background: theme.palette.background.default,
        animation: `${slideInRight} 0.8s ease-out 0.2s both`,
      }}
    >
      {/* Right Side Background Elements - More Subtle */}
      <Box
        sx={{
          position: 'absolute',
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha(blueThemeStyles.primary, 0.05)} 0%, transparent 70%)`,
          bottom: '10%',
          left: '10%',
          animation: `${float} 15s infinite ease-in-out`,
        }}
      />

      <Box
        sx={{
          width: '100%',
          p: { xs: 3, sm: 4 },
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Simple Content Area - No Card UI */}
        <Box
          sx={{
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AuthCenteredContent {...slotProps?.content}>{children}</AuthCenteredContent>
        </Box>
      </Box>
    </Box>
  );

  const renderMain = () => (
    <MainSection
      {...slotProps?.main}
      sx={[
        {
          display: 'flex',
          flexDirection: { xs: 'column', [layoutQuery]: 'row' },
          minHeight: '100vh',
          position: 'relative',
          overflow: 'hidden',
          p: 0,
        },
        ...(Array.isArray(slotProps?.main?.sx)
          ? (slotProps?.main?.sx ?? [])
          : [slotProps?.main?.sx]),
      ]}
    >
      {/* Left Side - Brand Section (70%) */}
      {renderLeftSide()}

      {/* Right Side - Auth Form Section (30%) */}
      {renderRightSide()}
    </MainSection>
  );

  return (
    <LayoutSection
      headerSection={renderHeader()}
      /** **************************************
       * @Footer
       *************************************** */
      /** **************************************
       * @Styles
       *************************************** */
      cssVars={{ '--layout-auth-content-width': '80%', ...cssVars }}
      sx={[{ position: 'relative' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {renderMain()}
    </LayoutSection>
  );
}
