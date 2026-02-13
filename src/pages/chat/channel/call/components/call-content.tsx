import { NoCallsYet } from 'src/pages/chat/components/shared/empty-states';
import { CallLoadingState } from 'src/pages/chat/components/shared/loading-states';

import { CallList } from './call-list';

interface CallContentProps {
  calls: any[];
  participants: any;
  loading: boolean;
  handleCallScroll: (event: React.UIEvent<HTMLDivElement>) => void;
}

export function CallContent({ calls, participants, loading, handleCallScroll }: CallContentProps) {
  // Show loading state when initially loading and no calls
  if (loading && (!calls || calls.length === 0)) {
    return <CallLoadingState />;
  }

  // Show empty state when no calls and not loading (note: original had a bug with this condition)
  if ((!calls || calls.length === 0) && !loading) {
    return <NoCallsYet />;
  }

  // Render call list
  return (
    <CallList
      messages={calls ?? []}
      participants={participants}
      loading={false}
      handleCallScroll={handleCallScroll}
    />
  );
}
