export type AvatarSize = 'small' | 'medium' | 'large';

export interface AssigneeAvatarsProps {
  selectedAssignee: any[];
  size?: AvatarSize;
  max?: number;
}

export interface AssigneeData {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  ProfileURL?: string;
  avatarUrl?: string;
  isUser?: boolean;
  assignedType?: 'USER' | 'TEAM';
}