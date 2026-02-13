# Call Channel Components

## Overview

This directory contains components for the Call/Voice channel, managing VoIP call functionality.

## Folder Structure

```
call/
├── hooks/
│   └── use-call-context.ts      # Call state management
├── components/
│   ├── call-popup.tsx            # Main call interface (380 lines)
│   ├── transfer-user.tsx         # Transfer functionality (9KB)
│   ├── call-dtmf.tsx            # DTMF keypad
│   ├── call-dialog.tsx          # Call dialogs
│   ├── call-details-dialog.tsx  # Call details
│   ├── call-list.tsx            # Call history
│   ├── call-content.tsx         # Content wrapper
│   └── call-skeleton.tsx        # Loading state
└── README.md
```

## Components

### CallPopup

Main call interface with controls:

- Mute/Unmute
- Hold/Resume
- DTMF keypad
- Call transfer
- Contact creation
- End call

**Features:**

- Real-time call state management
- Audio feedback for DTMF
- Contact integration
- Transfer functionality

### TransferUser

Call transfer interface:

- User/team selection
- Transfer initiation
- Search functionality

### DTMFButtons

DTMF keypad for in-call dialing:

- 0-9, \*, # keys
- Audio feedback
- Real-time DTMF sending

## Architecture

### Call Context Hook

Uses `useCallContext()` for centralized call state:

- `incomingCall` - Current call data
- `rejectCall()` - End call
- `pauseCall()` / `resumeCall()` - Hold functionality
- `muteCall()` / `unmuteCall()` - Mute control
- `transferCall()` - Transfer functionality
- `sendDTMF()` - DTMF tone sending

## Features

- VoIP call management
- DTMF tone generation
- Call transfer
- Mute/Hold controls
- Contact integration
- Call history

## Note

Call components use a **context-based architecture** with `useCallContext` hook managing all call state. The UI components are already well-separated from business logic through this context pattern.
