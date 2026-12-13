import { supabase } from '../src/lib/supabase';
import { useFonts as useSpaceGrotesk } from '@expo-google-fonts/space-grotesk';
import { useFonts as useManrope } from '@expo-google-fonts/manrope';
import { SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { Session } from '@supabase/supabase-js';
import { SplashScreen, Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const router = useRouter();
  const segments = useSegments();

  const [sgLoaded] = useSpaceGrotesk({ SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold });
  const [mLoaded]  = useManrope({ Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold });

  // Auth state listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  // Hide splash once fonts + session ready
  useEffect(() => {
    if ((sgLoaded && mLoaded) && session !== undefined) {
      SplashScreen.hideAsync();
    }
  }, [sgLoaded, mLoaded, session]);

  // Auth guard
  useEffect(() => {
    if (session === undefined) return; // still loading
    const inAuthGroup = segments[0] === 'auth';
    if (!session && !inAuthGroup) router.replace('/auth');
    if (session  &&  inAuthGroup) router.replace('/');
  }, [session, segments]);

  if (!sgLoaded || !mLoaded || session === undefined) return null;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#F3F1EB' },
        animation: 'slide_from_right',
      }}
    />
  );
}
