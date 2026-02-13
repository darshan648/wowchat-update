import type { SWRConfiguration } from 'swr';

import useSWR from 'swr';

import { fetcher } from 'src/lib/axios';

// ----------------------------------------------------------------------

const swrOptions: SWRConfiguration = {
  revalidateIfStale: false,
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
};

// ----------------------------------------------------------------------

export function useGetPosts() {
  const { data } = useSWR<any>('https://jsonplaceholder.typicode.com/posts', fetcher, swrOptions);
  return data;
}
