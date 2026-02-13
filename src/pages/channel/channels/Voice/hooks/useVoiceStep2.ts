import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useChannelContext } from 'src/pages/channel/hooks';
import { useGetAssigneeList } from 'src/pages/tickets/hooks/useGetAssigneeList';

export function useVoiceStep2() {
  const { t } = useTranslate('translation');
  const { state: channelState, setField, isLoading } = useChannelContext();
  const { voiceCallDetails } = channelState;

  const schema = validationSchema(
    [
      { name: 'didNum', required: true, maxLimit: 10 },
      { name: 'assignUsers', required: true },
    ],
    t
  );

  type FormValues = {
    assignUsers: any[];
    didNum: string;
  };

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { assignUsers: [], didNum: '' },
    values: {
      assignUsers: voiceCallDetails?.assignUsers || [],
      didNum: voiceCallDetails?.didNum || '',
    },
  });

  const { handleSubmit, watch, setValue, formState } = methods;

  const assigneeList = useGetAssigneeList({
    setValue: setValue as any,
    multiFieldAssign: voiceCallDetails?.assignUsers || [],
  });

  const [assignedId, didNum] = watch(['assignUsers', 'didNum']);

  const onSubmit = handleSubmit((data) => {
    // Handle form submission
  });

  const handleChange = ({ value, fieldName }: { value: any; fieldName: string }) => {
    if (fieldName === 'assignedId') {
      setField('voiceCallDetails', {
        ...voiceCallDetails,
        [fieldName]: value,
        assignedType: value?.isUser ? 'User' : 'Team',
      });
    } else if (fieldName === 'didNum') {
      setField('voiceCallDetails', {
        ...voiceCallDetails,
        [fieldName]: value,
      });
    }
  };

  const isNextDisabled = !didNum || !assignedId?.length || !formState.isValid;

  return {
    methods,
    assigneeList,
    assignedId,
    didNum,
    isLoading,
    isNextDisabled,
    setValue,
    onSubmit,
    handleChange,
  };
}
