import type { RootState } from 'src/redux/store';
import type { MentionItem } from 'react-mentions';
import type { Dispatch, SetStateAction } from 'react';

import { toast } from 'sonner';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect, useCallback } from 'react';

import { setIsPrivateNoteR } from 'src/pages/chat/slice/chatSlice';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { defaultFilter, type IDefaultFilter } from 'src/pages/tenants/tenants.types';
import { useFilterTeamMutation } from 'src/pages/setting/components/teams/slice/teamApi';
import { useFilterUserDetailMutation } from 'src/pages/setting/components/users/slice/userApi';

import { useAiAssist } from 'src/components/mention-input/useAiAssist';

export interface aiResponseHandlerType {
  type?: 'ai-assist' | 'generate-text' | 'transform-message';
  promptText?: string;
  mode?: 'polish' | 'formalize' | 'elaborate' | 'shorten' | 'helpMeWrite';
}

interface useMentionInputProps {
  setMessage?: Dispatch<SetStateAction<string>>;
  conversationHistory?: any[];
  isEmailChannel?: boolean;
}

interface ImentionsByType {
  user: string[];
  team: string[];
}

const updatedFilter: IDefaultFilter = {
  ...defaultFilter,
  filters: [...defaultFilter.filters, { fieldname: 'status', search: 'ACTIVE' }],
};

export function useMentionInput({
  setMessage,
  conversationHistory,
  isEmailChannel = false,
}: useMentionInputProps) {
  const [filterUserList] = useFilterUserDetailMutation();
  const [filterTeam] = useFilterTeamMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const dispatch = useDispatch();

  const { isPrivateNoteR } = useSelector((state: RootState) => (state as any).chat);

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loader, setLoader] = useState<boolean>(false);
  const [mentionsByType, setMentionsByType] = useState<ImentionsByType>({ user: [], team: [] });
  const [generatedText, setGeneratedText] = useState('');

  const { runAiAssist, loading: isFetchingAIReply, cancelAIRequest } = useAiAssist();

  const privateNoteToggler = () => {
    dispatch(setIsPrivateNoteR(!isPrivateNoteR));
    setMentionsByType({ user: [], team: [] });
    if (setMessage) setMessage('');
  };

  const mentionsHandler = (mentions: MentionItem[]) => {
    // Decode id + type
    const decodedMentions = mentions.map((m) => {
      const [realId, type] = m.id.split(':');
      return { ...m, id: realId, type };
    });

    // Deduplicate mentions
    const uniqueMentions = Array.from(
      new Map(decodedMentions.map((m) => [`${m.type}-${m.id}`, m])).values()
    );

    setMentionsByType({
      user: uniqueMentions.filter((m) => m.type === 'user').map((m) => m.id),
      team: uniqueMentions.filter((m) => m.type === 'team').map((m) => m.id),
    });
  };

  const handleMentionsBold = (text: string) => {
    const formatMentions = (txt: string) =>
      txt.replace(
        /@\[(.+?)\]\((.+?)\)/g, // @[display](id)
        (_, display) => `*${display}*`
      );
    return formatMentions(text);
  };

  const aiResponseHandler = async (params: aiResponseHandlerType) => {
    const type = params.type ?? 'ai-assist';
    const promptText = params.promptText ?? '';
    const mode = params.mode ?? 'helpMeWrite'; // default

    console.log('aiResponeseHandler => ', {
      conversationHistory: conversationHistory || [],
      type,
      promptText,
      mode,
      isEmailChannel,
    });

    const aiPayload = {
      summary: null,
      conversationHistory: conversationHistory || [],
      latestMessage: '',
      mode,
      isEmailChannel,
    };

    switch (type) {
      // ------------------------
      // 🧠 AI Assist reply
      // ------------------------
      case 'ai-assist': {
        const reply = await runAiAssist({ ...aiPayload, type: 'reply' });

        if (setMessage) setMessage(reply);
        break;
      }
      // ------------------------
      // ✍️ Generate text from prompt
      // ------------------------
      case 'generate-text': {
        if (!promptText) return;

        const reply = await runAiAssist({ ...aiPayload, latestMessage: promptText, type: 'reply' });
        setGeneratedText(reply);
        break;
      }
      // ------------------------
      // ✨ NEW — Transform message
      // ------------------------
      case 'transform-message': {
        if (!promptText) return;

        const reply = await runAiAssist({
          ...aiPayload,
          latestMessage: promptText,
          type: 'transform',
        });

        setGeneratedText(reply);
        break;
      }
      default:
        return;
    }
  };

  const insertBtnHandler = (text: string = '') => {
    if (setMessage) setMessage(generatedText);
    setGeneratedText('');
  };

  const clearGeneratedText = () => setGeneratedText('');

  const getProfileUrl = useCallback(
    async (filePath: string | null) => {
      if (filePath) {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
        return uploadFileUrl;
      }
      return '';
    },
    [getMediaUrl]
  );

  const getInitialAssigneeList = useCallback(async () => {
    try {
      setLoader(true);

      const labelText = (assignee: any) =>
        assignee?.users
          ? (assignee.teamName ?? '')
          : assignee?.firstName || assignee?.lastName
            ? `${assignee.firstName ?? ''} ${assignee.lastName ?? ''}`.trim()
            : (assignee.email ?? '');

      const [userRes, teamRes] = await Promise.all([
        filterUserList(updatedFilter).unwrap(),
        filterTeam(updatedFilter).unwrap(),
      ]);

      const users = await Promise.all(
        (userRes.list ?? []).map(async (user: any) => ({
          ...user,
          name: labelText(user).trim().length > 0 ? labelText(user) : 'No Title',
          isUser: true,
          ProfileURL: await getProfileUrl(user?.ProfileURL ?? ''),
          id: `${user.id}:user`,
          display: labelText(user).trim().length > 0 ? labelText(user) : 'No Title',
        }))
      );

      const teams = (teamRes.list ?? []).map((team: any) => ({
        ...team,
        name: labelText(team).trim().length > 0 ? labelText(team) : 'No Title',
        isUser: false,
        id: `${team.id}:team`,
        display: labelText(team).trim().length > 0 ? labelText(team) : 'No Title',
      }));

      const combined = [...users, ...teams];
      setSuggestions(combined);
      const options = [
        { id: 'isaac', display: 'Isaac Newton' },
        { id: 'sam', display: 'Sam Victor' },
        { id: 'emma', display: 'emmanuel@nobody.com' },
      ];

      // setSuggestions(options);
    } catch (err) {
      console.error('Error fetching initial list:', err);
      toast.error('Failed to load assignees');
    } finally {
      setLoader(false);
    }
  }, [filterUserList, filterTeam, getProfileUrl]);

  // fetch once when hook is mounted
  useEffect(() => {
    getInitialAssigneeList();
  }, [getInitialAssigneeList]);

  return {
    isPrivateNote: isPrivateNoteR,
    suggestions,
    mentionsByType,
    loader,
    privateNoteToggler,
    mentionsHandler,
    handleMentionsBold,
    // AI
    isFetchingAIReply,
    generatedText,
    aiResponseHandler,
    insertBtnHandler,
    clearGeneratedText,
    cancelAIRequest,
  };
}
