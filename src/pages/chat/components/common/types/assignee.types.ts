export interface AssigneeSelectorProps {
  selectedAssignee: any;
  onAssigneeChange: (assignee: any) => void;
  size?: 'small' | 'medium';
  label?: string;
  placeholder?: string;
}

export interface AssigneeMenuProps {
  selectedAssignee: any[];
  onAssigneeChange: (assignees: any[]) => void;
  anchorEl: HTMLElement | null;
  onClose: () => void;
}