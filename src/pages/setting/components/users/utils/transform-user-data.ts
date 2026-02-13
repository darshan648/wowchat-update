export function createUserTransform(getMediaUrl: any) {
  return async function transformUserData(user: any) {
    let profileUrl = '';

    if (user.ProfileURL) {
      try {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: user.ProfileURL });
        profileUrl = uploadFileUrl;
      } catch (error) {
        // Fallback or log if needed
      }
    }

    return {
      ...user,
      userName:
        user.firstName || user.lastName
          ? [user.firstName, user.lastName].filter(Boolean).join(' ')
          : user.email || '',
      ProfileURL: profileUrl || user.ProfileURL || '',
      role: user.roles?.map((r: any) => r.name).join(', ') || '',
    };
  };
}
