import type { RootState } from 'src/redux/store';

import { useState, useEffect } from 'react';

import { useAppSelector } from 'src/hook/hooks'; // adjust path

import { useGetMediaUrlMutation } from '../slice/chatApi';

export const useAuthDetails = () => {
  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);
  const [getMediaUrl] = useGetMediaUrlMutation();

  const [authDetails, setAuthDetails] = useState<any>(null);

  useEffect(() => {
    let isCancelled = false;

    const fetchAuthDetails = async () => {
      if (!loginApiData) {
        if (!isCancelled) {
          setAuthDetails(null);
        }
        return;
      }

      if ('ProfileURL' in loginApiData && loginApiData.ProfileURL) {
        try {
          const filePath = loginApiData.ProfileURL;
          const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });

          if (!isCancelled) {
            setAuthDetails({
              ...loginApiData,
              ProfileURL: uploadFileUrl,
            });
          }
        } catch (err: any) {
          if (err.name === 'AbortError') return;
          console.error('Error fetching profile URL:', err);
          if (!isCancelled) {
            setAuthDetails(loginApiData); // fallback to original
          }
        }
      } else {
        if (!isCancelled) {
          setAuthDetails(loginApiData);
        }
      }
    };

    fetchAuthDetails();

    return () => {
      isCancelled = true;
    };
  }, [loginApiData]);

  return {
    authDetails,
  };
};
