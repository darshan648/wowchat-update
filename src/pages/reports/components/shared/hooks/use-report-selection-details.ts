import { useState } from 'react';

import { useGetChannelDtlMutation } from 'src/pages/channel/slice/channelApi';
import { useGetUserDtlMutation } from 'src/pages/setting/components/users/slice/userApi';
import { useGetTeamDtlMutation } from 'src/pages/setting/components/teams/slice/teamApi';

import type { AssigneeOption } from './types';

export function useReportSelectionDetails() {
  const [selectedAssignee, setSelectedAssignee] = useState<string | number | null>(null);
  const [selectedAssigneeDtl, setSelectedAssigneeDtl] = useState<AssigneeOption | null>(null);

  const [getUserDetail] = useGetUserDtlMutation();
  const [getTeamDtl] = useGetTeamDtlMutation();
  const [getChannelDtl] = useGetChannelDtlMutation();

  const fetchDetails = async (id: string | number, type: string) => {
    try {
      if (type === 'user') {
        const userDetail = await getUserDetail(String(id)).unwrap();
        setSelectedAssigneeDtl(userDetail);
        setSelectedAssignee(userDetail.id);
      } else if (type === 'teams') {
        const teamDetail = await getTeamDtl({ id: String(id) }).unwrap();
        setSelectedAssigneeDtl(teamDetail);
        setSelectedAssignee(teamDetail.id);
      } else if (type === 'channel') {
        const channelDetail = await getChannelDtl(String(id)).unwrap();
        const detail = channelDetail?.data?.channel || null;
        setSelectedAssigneeDtl(detail);
        setSelectedAssignee(detail?.id || null);
      }
    } catch (error) {
      console.error('❌ Error in fetchDetails:', error);
    }
  };

  return {
    selectedAssignee,
    selectedAssigneeDtl,
    setSelectedAssignee,
    setSelectedAssigneeDtl,
    fetchDetails,
  };
}
