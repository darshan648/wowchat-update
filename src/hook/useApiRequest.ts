export const useApiRequest = <T>(mutationHook: () => T) => {
  const [trigger, { isLoading, error, data }]: [
    any,
    { isLoading: boolean; error: any; data: any },
  ] = mutationHook() as any;
  return { trigger, isLoading, error, data };
};
