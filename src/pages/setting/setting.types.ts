export interface ITeamItem {
  id: string;
  teamName: string;
  noOfUsers: number;
  users: IUserItem[] | [];
  createdDate: string;
  status: string;
}

export interface IUserItem {
  id: string;
  username: string;
  email: string;
  role: string;
  joinedDate: string;
  status: string;
  firstName?: string;
  lastName?: string;
}
