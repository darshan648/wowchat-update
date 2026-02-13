import React from 'react';

import { Skeleton } from '@mui/material';

import { renderInfoItem } from 'src/components/singlefieldedit/renderInfoItem';

export function EditableInfoItem(props: {
  name: string;
  icon: string;
  label: string;
  loading: boolean;
  children: React.ReactNode;
}) {
  return renderInfoItem(
    props.name,
    props.icon,
    props.label,
    props.loading ? <Skeleton variant="text" sx={{ width: '100%' }} /> : props.children
  );
}
