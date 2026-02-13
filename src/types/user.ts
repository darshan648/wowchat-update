import type { IDateValue, ISocialLink } from './common';

// ----------------------------------------------------------------------

export type IUserTableFilters = {
  name: string;
  role: string[];
  status: string;
};

export type IUserProfileCover = {
  name: string;
  role: string;
  coverUrl: string;
  avatarUrl: string;
};

export type IUserProfile = {
  id: string;
  role: string;
  quote: string;
  email: string;
  school: string;
  country: string;
  company: string;
  totalFollowers: number;
  totalFollowing: number;
  socialLinks: ISocialLink;
};

export type IUserProfileFollower = {
  id: string;
  name: string;
  country: string;
  avatarUrl: string;
};

export type IUserProfileGallery = {
  id: string;
  title: string;
  imageUrl: string;
  postedAt: IDateValue;
};

export type IUserProfileFriend = {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
};

export type IUserProfilePost = {
  id: string;
  media: string;
  message: string;
  createdAt: IDateValue;
  personLikes: { name: string; avatarUrl: string }[];
  comments: {
    id: string;
    message: string;
    createdAt: IDateValue;
    author: { id: string; name: string; avatarUrl: string };
  }[];
};

export type IUserCard = {
  id: string;
  name: string;
  role: string;
  coverUrl: string;
  avatarUrl: string;
  totalPosts: number;
  totalFollowers: number;
  totalFollowing: number;
};

export type IUserItem = {
  id: string;
  name: string;
  city: string;
  role: string;
  email: string;
  state: string;
  status: string;
  address: string;
  country: string;
  zipCode: string;
  company: string;
  avatarUrl: string;
  phoneNumber: string;
  isVerified: boolean;
};

export type IUserAccountBillingHistory = {
  id: string;
  price: number;
  invoiceNumber: string;
  createdAt: IDateValue;
};

export type TicketsList = {
  id: string;
  subject: string;
  status: string;
  assigned_to: string;
  created_date: string;
  priority: string;
  action: string;
};

export type AccountList = {
  id: string;
  account_name: string;
  website: string;
  email: string;
  contact_number: string;
  address: string;
  owner: string;
  status: string;
  rating: number;
  type: string;
  ProfileURL: string;
  action: string;
};

export type TeamList = {
  id: string;
  teamName: string;
  noOfUsers: string;
  createdDate: string;
  status: string;
  action: string;
};

export type FilterCondition = {
  fieldname: string;
  search?: string;
  sort?: number;
  range?: {
    from: string;
    to: string;
  };
};

export type Filters = {
  filters: FilterCondition[]; // Array of filter conditions
  globalSearch?: string; // Optional global search
  combineFieldsGroups?: string[][]; // Array of arrays of field names
  page: number; // Current page number
  limit: number; // Number of items per page
};

export type CustomLabelsList = {
  id: string;
  labelName: string;
  labelType: string;
  labelDescription: string;
  labelColor: string;
};
export type BroadcastData = {
  id: string;
  broadcast_name: string;
  created_date: string;
  created_by: string;
  recipients: number;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  status: string;
  action: string;
};
export type ChannelData = {
  id: string;
  channel_name: string;
  icon: string;
};

export type TemplateList = {
  id: string;
  status: string;
  title: string;
  message: string;
  additionalInfo: string;
  timestamp: string;
  mediatype: string;
  templateName: string;
  templateMsg: string;
};

export type CallDetailsList = {
  id: string;
  date_time: string;
  from: string;
  to: string;
  didId: string;
  callType: string;
  duration: string;
  talk_time: string;
  status: string;
  audioplay: string;
};

export interface IConversation {
  id: string;
  status: string;
  lastActivity: string;
  createdAt: string;
  updatedAt: string;
  contact?: {
    id: string;
    firstName?: string;
    lastName?: string;
    ProfileURL?: string;
    company?: {
      name?: string;
    };
  };
  assignedId?: string;
  assignedType?: 'USER' | 'TEAM';
  assignedUser?: any;
  assignedTeam?: any;
  channelId?: string;
  lastMessage?: string;
}
