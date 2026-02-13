import { useRef, useState, useEffect } from 'react';

import { useFilterLabelMutation } from 'src/pages/setting/components/custom-labels/slice/labelApi';

export interface FilterState {
  status: string;
  assignment: string;
  assignedId?: string;
  assignedType?: string;
  labelIds?: string[];
}

interface UseStatusFilterProps {
  selectedChannelName?: string;
  onApplyFilter: (filters: FilterState | null) => void;
}

export const useStatusFilter = ({ selectedChannelName, onApplyFilter }: UseStatusFilterProps) => {
  const [filters, setFilters] = useState<FilterState>({ status: 'OPEN', assignment: 'ALL' });
  const [selectedAssignee, setSelectedAssignee] = useState<any>(null);
  const [selectedLabels, setSelectedLabels] = useState<any[]>([]);
  const [labelList, setLabelList] = useState<any[]>([]);

  const prevChannelNameRef = useRef<string>();
  const [getLabelList] = useFilterLabelMutation();

  // Reset filters when channel changes
  useEffect(() => {
    if (prevChannelNameRef.current && prevChannelNameRef.current !== selectedChannelName) {
      setFilters({ status: 'OPEN', assignment: 'ALL' });
      setSelectedAssignee(null);
      setSelectedLabels([]);
      onApplyFilter(null);
    }
    prevChannelNameRef.current = selectedChannelName;
  }, [selectedChannelName, onApplyFilter]);

  // Fetch labels on mount
  useEffect(() => {
    fetchLabelList();
  }, []);

  const fetchLabelList = async () => {
    const payload = { filters: [], globalSearch: '', page: 1, limit: 100 };
    const res = await getLabelList(payload);
    setLabelList(res?.data?.list || []);
  };

  const handleChangeStatus = (event: any) => {
    setFilters((prev) => ({ ...prev, status: event.target.value }));
  };

  const handleChangeAssignment = (event: any) => {
    setFilters((prev) => ({ ...prev, assignment: event.target.value }));
  };

  const handleSelectLabels = (labels: any[]) => {
    setSelectedLabels(labels);
  };

  const handleSearchLabels = async (query: string) => {
    const payload = {
      filters: query ? [{ fieldname: 'labelName', search: query }] : [],
      globalSearch: '',
      page: 1,
      limit: 100,
    };
    const res = await getLabelList(payload);
    setLabelList(res?.data?.list || []);
  };

  const handleApply = () => {
    const activeFilters: FilterState = { ...filters };

    if (selectedAssignee) {
      activeFilters.assignedId = selectedAssignee.id;
      activeFilters.assignedType =
        selectedAssignee.assignedType || (selectedAssignee.isUser ? 'USER' : 'TEAM');
    }

    if (selectedLabels && selectedLabels.length > 0) {
      activeFilters.labelIds = selectedLabels.map((label) => label.id);
    }

    onApplyFilter(activeFilters);
  };

  const handleReset = () => {
    const defaultFilters = { status: 'OPEN', assignment: 'ALL' };
    setFilters(defaultFilters);
    setSelectedAssignee(null);
    setSelectedLabels([]);
    onApplyFilter(null);
  };

  const hasActiveFilters =
    filters.status !== 'ALL' ||
    filters.assignment !== 'ALL' ||
    selectedAssignee !== null ||
    selectedLabels.length > 0;

  return {
    filters,
    selectedAssignee,
    selectedLabels,
    labelList,
    hasActiveFilters,
    setSelectedAssignee,
    handleChangeStatus,
    handleChangeAssignment,
    handleSelectLabels,
    handleSearchLabels,
    handleApply,
    handleReset,
  };
};
