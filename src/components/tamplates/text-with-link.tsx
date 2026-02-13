import React from "react";

// import ReplyIcon from "@mui/icons-material";
// import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Box, Link, Divider, Typography } from "@mui/material";

interface LinkItem {
  href: string;
  text: string;
}

interface TextWithLinkProps {
  header?: string;
  textmessage: string;
  link: LinkItem[];
  timestamp: string;
}

const TextWithLink: React.FC<TextWithLinkProps> = ({ header, textmessage, link, timestamp }) => (
  <Box p={2}>
    <Typography variant="subtitle1" fontWeight="bold" gutterBottom >
      {header}
    </Typography>
    <Typography variant="body2" color="textPrimary" sx={{ lineHeight: 1.5 , whiteSpace: "pre-line"}}>
      {textmessage}
    </Typography>
    <Typography variant="caption" color="textSecondary" display="block" mt={2} textAlign="right">
      {timestamp}
    </Typography>
    <Divider sx={{ borderStyle: "dashed", my: 1,}} />
    <Box mt={1}>
      {link.map((item, index) => (
        <Box key={index} sx={{ 
          display: "flex", 
          alignItems: "center",
          justifyContent: "center",
        }} gap={0.5} mt={1} >
          <Link
            href={item.href}
            target="_blank"
            rel="noopener"
            sx={{
              color: "#007AFF",
              fontWeight: 500,
              textDecoration: "none",
              fontSize: "14px",
              '&:hover': { textDecoration: "underline" },
            }}
          >
            {item.text}
          </Link>
        </Box>
      ))}
    </Box>
 
  </Box>
);

export default TextWithLink;