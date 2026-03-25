import { Stack, Redirect, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { supabase } from '../lib/supabase';
import { Colors } from '../constants/theme';
import { View, Text } from 'react-native';

export default function RootLayout() {
  const { session, setSession, loadProfile, profile, isLoading } = useStore();
  const segments = useSegments();
  const [authInitialized, setAuthInitialized] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
         const { data, error } = await supabase.auth.signInAnonymously();
         if (!error) setSession(data.session);
      } else {
        setSession(session);
      }
      setAuthInitialized(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      loadProfile();
    }
  }, [session]);

  if (!authInitialized || isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#444', fontSize: 10 }}>LOADING...</Text>
      </View>
    );
  }

  const inTabsGroup = segments[0] === '(tabs)';
  const inOnboardingGroup = segments[0] === 'onboarding';

  // Perform redirection via component instead of imperative router call
  // to avoid race conditions with navigator mount.
  if (session && !profile && !inOnboardingGroup) {
    return <Redirect href="/onboarding/step1" />;
  }
  
  if (session && profile && !inTabsGroup) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
