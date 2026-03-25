import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Typography, Layout } from '../../constants/theme';
import { Hairline } from '../../components/Hairline';
import { useStore, FocusArea } from '../../store/useStore';
import { supabase } from '../../lib/supabase';
import { generateDailyTasks } from '../../lib/taskGenerator';
import { format } from 'date-fns';

const AREAS: FocusArea[] = ['Fitness', 'Money', 'Discipline', 'Learning', 'Social'];

export default function Step4() {
  const { pastGoal, currentState, blocker } = useLocalSearchParams();
  const [selected, setSelected] = useState<FocusArea[]>([]);
  const { session, loadProfile } = useStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const toggle = (area: FocusArea) => {
    if (selected.includes(area)) {
      setSelected(selected.filter(a => a !== area));
    } else {
      if (selected.length >= 2) return;
      setSelected([...selected, area]);
    }
  };

  const handleFinish = async () => {
    if (selected.length === 0 || loading) return;
    
    let uid = session?.user?.id;
    if (!uid) {
      console.error('[Step4] No user session found');
      return;
    }

    console.log('[Step4] Starting finish for user:', uid);
    setLoading(true);

    try {
      const profileData = {
        id: uid,
        past_goal: pastGoal as string,
        current_state: currentState as string,
        blocker: (blocker as string) || null,
        focus_areas: selected,
        streak: 0,
      };

      console.log('[Step4] Inserting profile...', profileData);
      const { error: profileError } = await supabase.from('profiles').insert(profileData);
      
      if (profileError) {
        throw new Error(`Profile Insert Error: ${profileError.message}`);
      }

      console.log('[Step4] Profile inserted, generating tasks...');
      const tasks = generateDailyTasks(selected);
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      
      const taskRows = tasks.map(t => ({
        user_id: uid,
        title: t.title,
        area: t.area,
        date: todayStr,
        completed: false,
      }));

      const { error: tasksError } = await supabase.from('tasks').insert(taskRows);
      if (tasksError) {
        throw new Error(`Tasks Insert Error: ${tasksError.message}`);
      }

      console.log('[Step4] Success. Loading profile and redirecting...');
      await loadProfile();
    } catch (e: any) {
      console.error('[Step4] Finish Failed:', e.message || e);
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: Layout.padding, paddingTop: 80, backgroundColor: Colors.background }}>
      <Text style={Typography.subLabel}>04 / 04</Text>
      <Text style={[Typography.headline, { marginTop: 20 }]}>Select 1-2 focus areas.</Text>
      
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 40, gap: 12 }}>
        {AREAS.map(area => {
          const isSelected = selected.includes(area);
          return (
            <Pressable
              key={area}
              onPress={() => toggle(area)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderWidth: 1,
                borderColor: isSelected ? Colors.text.primary : Colors.border.tag,
                backgroundColor: isSelected ? Colors.text.primary : Colors.backgrounds.tag,
                borderRadius: 4,
              }}>
              <Text style={[Typography.focusTag, { color: isSelected ? Colors.text.inverted : Colors.text.primary }]}>
                {area}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flex: 1 }} />
      <Hairline style={{ marginBottom: 20 }} />
      <Pressable onPress={handleFinish} style={{ alignSelf: 'flex-start', paddingBottom: 40 }}>
        <Text style={[Typography.headline, { color: selected.length > 0 ? Colors.text.primary : Colors.text.muted }]}>
          {loading ? 'FINISHING...' : 'FINISH'}
        </Text>
      </Pressable>
    </View>
  );
}
