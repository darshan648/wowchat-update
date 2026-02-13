import { useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import { useTheme } from '@mui/material/styles';

import { dashboardNavColorVars } from 'src/layouts/dashboard/css-vars';

import { useSettingsContext } from 'src/components/settings';

import { useCollapseNav } from '../hooks/use-collapse-nav';

// ----------------------------------------------------------------------

export function useChatUI() {
  const theme = useTheme();

  const settings = useSettingsContext();

  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  const [sendDisable, setSendDisable] = useState(false);

  const selectMessageChat = useBoolean(false);

  const roomNav = useCollapseNav();

  const conversationsNav = useCollapseNav();

  const isNavMini = settings.state.pannelLayout === 'mini';

  const navVars = dashboardNavColorVars(theme, 'integrate', settings.state.navLayout);

  const onToggleNav = () => {
    settings.setField(
      'pannelLayout',
      settings.state.pannelLayout === 'vertical' ? 'mini' : 'vertical'
    );
  };

  const onCloseMobileDetails = () => setMobileDetailsOpen(false);

  const onToggleMobileDetails = () => setMobileDetailsOpen(true);

  return {
    // State
    mobileDetailsOpen,
    setMobileDetailsOpen,
    sendDisable,
    setSendDisable,
    selectMessageChat,
    isNavMini,
    navVars,

    // Nav
    roomNav,
    conversationsNav,
    onToggleNav,
    onCloseMobileDetails,
    onToggleMobileDetails,
  };
}
