import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import Constants from 'expo-constants';

const PUSH_MESSAGES = [
  "You said you'd change.",
  "Still the same person?",
  "Don't disappoint your past self.",
  "The version of you that made that goal is still waiting.",
  "Same excuses as yesterday?",
  "This is the moment you keep skipping.",
  "You had a plan. It's not too late. Open the app."
];

function getRandomMessage() {
  return PUSH_MESSAGES[Math.floor(Math.random() * PUSH_MESSAGES.length)];
}

export function useNotifications() {
  const { tasks } = useStore();

  useEffect(() => {
    // We use dynamic require to avoid the side-effect of importing expo-notifications 
    // at the top level, which triggers push token registration in Expo Go.
    let Notifications: any;
    try {
      Notifications = require('expo-notifications');
    } catch (e) {
      console.warn('Failed to load expo-notifications');
      return;
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });

    async function configureNotifications() {
      // Direct local notification scheduling only.
      // We avoid getExpoPushTokenAsync entirely.
      
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') return;

      await Notifications.cancelAllScheduledNotificationsAsync();

      // Morning 8AM Local
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Past Me",
          body: getRandomMessage(),
        },
        trigger: {
          hour: 8,
          minute: 0,
          repeats: true,
        },
      });

      // Evening 8PM Local if tasks pending
      const allCompleted = tasks.length === 3 && tasks.every(t => t.completed);
      if (!allCompleted) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "Past Me",
            body: getRandomMessage(),
          },
          trigger: {
            hour: 20,
            minute: 0,
            repeats: true,
          },
        });
      }
    }

    configureNotifications();
  }, [tasks]); 
}
