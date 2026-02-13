// ----------------------------------------------------------------------

import { RenderAssigneePopover } from './render-assignee-popover';

type ChatHeaderAssigneeMenuProps = {
  assigneePopOver: any;
  assigneeList: any;
  setQueryParams: (params: any) => void;
  setAssigneeList: (list: any) => void;
  isFetching: boolean;
  scrollRef: React.RefObject<HTMLDivElement>;
  selectedAssignees: any;
  handleSelectAssignee: (assignee: any) => void;
  selectedAssigneeDtl: any;
  userPagination: any;
  teamPagination: any;
  setUserPagination: (pagination: any) => void;
  setTeamPagination: (pagination: any) => void;
  handleCloseDailog: () => void;
};

export function ChatHeaderAssigneeMenu({
  assigneePopOver,
  assigneeList,
  setQueryParams,
  setAssigneeList,
  isFetching,
  scrollRef,
  selectedAssignees,
  handleSelectAssignee,
  selectedAssigneeDtl,
  userPagination,
  teamPagination,
  setUserPagination,
  setTeamPagination,
  handleCloseDailog,
}: ChatHeaderAssigneeMenuProps) {
  return (
    <RenderAssigneePopover
      assigneePopOver={assigneePopOver}
      assigneeList={assigneeList}
      setQueryParams={setQueryParams}
      setAssigneeList={setAssigneeList}
      isFetching={isFetching}
      scrollRef={scrollRef}
      selectedAssignees={selectedAssignees}
      handleSelectAssignee={handleSelectAssignee}
      selectedAssigneeDtl={selectedAssigneeDtl}
      userPagination={userPagination}
      teamPagination={teamPagination}
      setUserPagination={setUserPagination}
      setTeamPagination={setTeamPagination}
      handleCloseDailog={handleCloseDailog}
    />
  );
}
