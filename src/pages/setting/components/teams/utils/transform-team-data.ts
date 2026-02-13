export function createTeamTransform() {
  return function transformTeamData(team: any) {
    return {
      ...team,
      teamName: team.teamName || team.name,
      noOfUsers: team.noOfUsers ?? team.users?.length ?? 0,
      createdAt: team.createdDate || team.createdAt, // Map for sort/display
    };
  };
}
