import { memo, useState } from 'react';

import { Typography } from '@mui/material';

import { linkify, getDirection } from 'src/pages/chat/utils/text-formatting';

import { SafeHTML } from 'src/components/safe-html';

interface ExpandableTextProps {
  text: string;
  maxLength?: number;
}

export default memo(
  function ExpandableText({ text, maxLength = 150 }: ExpandableTextProps) {
    const [expanded, setExpanded] = useState(false);
    const charLimit = 500;

    const toggleExpand = () => {
      setExpanded((prev) => !prev);
    };

    const isLongText = text.length > charLimit;
    const displayedText = expanded ? text : text.slice(0, charLimit);

    return (
      <Typography
        variant="body2"
        dir={getDirection(text)}
        sx={{
          fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
          wordWrap: 'break-word',
          whiteSpace: 'pre-line',
          overflowWrap: 'break-word',
        }}
      >
        <SafeHTML html={linkify(displayedText)} />
        {isLongText && (
          <span
            style={{ color: '#1976d2', cursor: 'pointer', marginLeft: 4 }}
            onClick={toggleExpand}
          >
            {expanded ? ' See less' : ' ...See more'}
          </span>
        )}
      </Typography>
    );
  },
  (prev, next) => prev.text === next.text
);
