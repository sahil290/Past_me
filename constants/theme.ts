import { TextStyle } from 'react-native';
export const Colors = {
  background: '#0c0c0c',
  text: {
    primary: '#ffffff',
    secondary: '#aaaaaa',
    muted: '#444444',
    taskNumber: '#333333',
    inverted: '#0c0c0c',
  },
  border: {
    rule: '#1c1c1c',
    tag: '#282828',
    checkbox: '#333333',
  },
  backgrounds: {
    tag: '#161616',
    pill: '#ffffff',
  }
};

export const Typography = {
  headline: {
    fontSize: 34,
    fontWeight: '500' as const,
    letterSpacing: -0.5,
    color: Colors.text.primary,
  },
  subLabel: {
    fontSize: 11,
    fontWeight: '400' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.54, // ~0.14em
    color: Colors.text.muted,
  },
  taskText: {
    fontSize: 14,
    fontWeight: '400' as const,
    color: Colors.text.secondary,
  },
  taskTextCompleted: {
    fontSize: 14,
    fontWeight: '400' as const,
    color: Colors.text.taskNumber,
    textDecorationLine: 'line-through' as const,
  },
  taskNumber: {
    fontSize: 11,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
    color: Colors.text.taskNumber,
  } as TextStyle,
  focusTag: {
    fontSize: 10,
    fontWeight: '400' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.6, // ~0.06em
    color: Colors.text.primary,
  },
  progressFraction: {
    fontSize: 42,
    fontWeight: '500' as const,
    color: Colors.text.primary,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '400' as const,
    textTransform: 'uppercase' as const,
    color: Colors.text.muted,
  },
  streakPill: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: Colors.text.inverted,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '400' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 1, // ~0.1em
  }
};

export const Layout = {
  padding: 24,
};
