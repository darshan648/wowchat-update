import { useRef, useState, useEffect } from 'react';

import { Tooltip, Typography } from '@mui/material';

type TruncatedTextProps = {
  text: string;
  variant?: 'body2' | 'h6';
  color?: string;
  lineClamp?: number;
  sx?: object;
};

export function TruncatedText({
  text,
  variant = 'body2',
  color = 'text.secondary',
  lineClamp = 3,
  sx = {},
}: TruncatedTextProps) {
  const textRef = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const element = textRef.current;
    if (element) {
      setIsTruncated(element.scrollHeight > element.clientHeight);
    }
  }, [text]);

  return (
    <Tooltip title={text} arrow disableHoverListener={!isTruncated}>
      <Typography
        ref={textRef}
        variant={variant}
        color={color}
        sx={{
          display: '-webkit-box',
          WebkitLineClamp: lineClamp,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          ...sx,
        }}
      >
        {text}
      </Typography>
    </Tooltip>
  );
}
