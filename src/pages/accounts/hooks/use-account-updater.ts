import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { useUpdateAccountMutation } from '../slice/accountsApi';

import type { IAccount } from '../accounts.types';

export function useAccountUpdater(args: {
  currentUser: IAccount | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<IAccount | null>>;
  loginUserId?: string | null;
  t: (key: string) => string;
}) {
  const { currentUser, setCurrentUser, loginUserId, t } = args;

  const [updateAccount, { isLoading: isUpdating }] = useUpdateAccountMutation();
  const [getMediaUrl] = useGetMediaUrlMutation(); // Add media URL mutation
  const [updatingFieldKey, setUpdatingFieldKey] = useState<string | null>(null);
  const [localUser, setLocalUser] = useState<IAccount | null>(currentUser);

  useEffect(() => {
    setLocalUser(currentUser);
  }, [currentUser]);

  const handleSubmit = async (singleFieldData: Record<string, unknown>): Promise<boolean> => {
    const fieldName = Object.keys(singleFieldData)[0];
    const isCustomField = fieldName?.toLowerCase().startsWith('cf_') ?? false;

    setUpdatingFieldKey(fieldName);

    try {
      await updateAccount({
        id: currentUser?.id ?? '',
        updates: {
          name: currentUser?.name,
          ...(isCustomField ? { customFields: singleFieldData } : singleFieldData),
          modifiedById: loginUserId ?? undefined,
        },
      }).unwrap();

      // Check if ProfileURL is being updated
      let finalValue = singleFieldData[fieldName];
      if (fieldName === 'ProfileURL' && typeof finalValue === 'string' && finalValue) {
        try {
          const res = await getMediaUrl({ fileName: finalValue }).unwrap();
          finalValue = typeof res === 'string' ? res : ((res as any)?.url ?? finalValue);
        } catch (error) {
          console.error('Error fetching signed URL:', error);
        }
      }

      setLocalUser((prev) => {
        if (!prev) return prev;

        if (isCustomField) {
          const updatedUser: IAccount = {
            ...prev,
            customFields: (prev.customFields ?? []).map((f: any) =>
              f.name === fieldName ? { ...f, values: (singleFieldData as any)[fieldName] } : f
            ),
          };
          setCurrentUser(updatedUser);
          return updatedUser;
        }

        const updatedUser: IAccount = {
          ...prev,
          ...(singleFieldData as any),
          [fieldName]: finalValue, // Use the signed URL for ProfileURL if applicable
        };
        setCurrentUser(updatedUser);
        return updatedUser;
      });

      toast.success(
        fieldName === 'ProfileURL'
          ? t('PROFILE_PICTURE_UPDATED_SUCCESSFULLY')
          : t('ACCOUNT_UPDATED_SUCCESSFULLY')
      );

      return true;
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong');
      return false;
    } finally {
      setUpdatingFieldKey(null);
    }
  };

  return { localUser, isUpdating, updatingFieldKey, handleSubmit };
}
