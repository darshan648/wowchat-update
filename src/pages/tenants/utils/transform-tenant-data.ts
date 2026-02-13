import { setTenantIdLS } from 'src/utils/localStorageUtils';

export function createTenantTransform(getMediaUrl: any) {
  return async function transformTenantData(item: any) {
    // This replicates the original behavior of setting LS for media fetch
    // Although inefficient/weird, it matches the verified behavior
    // if (item.id) setTenantIdLS(item.id);

    let profileUrl = '';
    if (item.ProfileURL) {
      try {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: item.ProfileURL });
        profileUrl = uploadFileUrl;
      } catch (error) {
        // Fallback
      }
    }

    return {
      ...item,
      ProfileURL: profileUrl,
    };
  };
}
