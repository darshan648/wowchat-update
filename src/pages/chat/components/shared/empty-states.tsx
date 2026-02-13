import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { EmptyContent } from 'src/components/empty-content';

// Empty state when no conversation is selected
export function NoConversationSelected() {
  const { t } = useTranslate('translation');

  return (
    <EmptyContent
      title={t('NO_CONVERSATION_SELECTED')}
      description={t('PLEASE_SELECT_A_CONVERSATION_TO_START')}
      imgUrl={`${CONFIG.assetsDir}/assets/icons/empty/ic-mail.svg`}
    />
  );
}

// Empty state for conversations with no messages
export function EmptyConversation() {
  const { t } = useTranslate('translation');

  return (
    <EmptyContent
      title={t('EMPTY_CONVERSATION')}
      imgUrl={`${CONFIG.assetsDir}/assets/icons/empty/ic-chat-empty.svg`}
    />
  );
}

// Empty state for calls
export function NoCallsYet() {
  const { t } = useTranslate('translation');

  return (
    <EmptyContent
      title={t('NO_CALLS_YET')}
      imgUrl={`${CONFIG.assetsDir}/assets/icons/empty/ic-chat-empty.svg`}
    />
  );
}

// Empty state for emails
export function NoEmailYet() {
  const { t } = useTranslate('translation');

  return (
    <EmptyContent
      title={t('NO_EMAIL_YET')}
      imgUrl={`${CONFIG.assetsDir}/assets/icons/empty/ic-chat-empty.svg`}
    />
  );
}

// Empty state for unsupported channels
export function UnsupportedChannel() {
  return (
    <EmptyContent
      title="Unsupported Channel"
      description="This type of conversation is not supported yet."
      imgUrl={`${CONFIG.assetsDir}/assets/icons/empty/ic-chat-empty.svg`}
    />
  );
}
