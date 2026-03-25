import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, Animated, StyleSheet } from 'react-native';
import { Colors, Typography, Layout } from '../../constants/theme';
import { StreakPill } from '../../components/StreakPill';
import { ProgressBar } from '../../components/ProgressBar';
import { Checkbox } from '../../components/Checkbox';
import { Hairline } from '../../components/Hairline';
import { useStore } from '../../store/useStore';
import { format, getDayOfYear } from 'date-fns';
import { useNotifications } from '../../hooks/useNotifications';
import { generateDailyTasks } from '../../lib/taskGenerator';
import { supabase } from '../../lib/supabase';

const HEADLINES = [
  "You wanted to be. Still possible.",
  "A better version of you. Still waiting.",
  "The plan hasn't changed. You have.",
  "Same day. Different choice.",
  "You said you'd start. This is the start.",
  "It's not too late. Open the list."
];

const BOTTOM_LINES = [
  "Do not skip.",
  "No excuses today.",
  "Just get it done.",
  "The friction is the point.",
];

function AnimatedTaskRow({ task, idx, onToggle }: { task: any; idx: number; onToggle: () => void }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: idx * 120,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        delay: idx * 120,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const strikeAnim = useRef(new Animated.Value(task.completed ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(strikeAnim, {
      toValue: task.completed ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [task.completed]);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <Hairline />
      <Pressable
        onPress={onToggle}
        style={({ pressed }) => [{
          flexDirection: 'row',
          alignItems: 'flex-start',
          paddingVertical: 18,
          opacity: pressed ? 0.7 : 1,
        }]}>
        <Text style={[Typography.taskNumber, { width: 30, marginTop: 4 }]}>0{idx + 1}</Text>
        <View style={{ marginTop: 2 }}>
          <Checkbox checked={task.completed} />
        </View>
        <View style={{ flex: 1, marginLeft: 16 }}>
          <Text style={task.completed ? Typography.taskTextCompleted : Typography.taskText}>
            {task.title}
          </Text>
          {task.area && (
            <View style={{
              alignSelf: 'flex-start',
              marginTop: 8,
              borderWidth: 0.5,
              borderColor: Colors.border.tag,
              borderRadius: 3,
              paddingVertical: 2,
              paddingHorizontal: 6,
              backgroundColor: Colors.backgrounds.tag,
            }}>
              <Text style={Typography.focusTag}>{task.area}</Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function Home() {
  const { profile, tasks, loadTasks, toggleTask, incrementStreak, resetStreak, session } = useStore();
  useNotifications();
  const [loading, setLoading] = useState(true);

  const todayStr = format(new Date(), 'MMM dd, yyyy').toUpperCase();
  const dbDateStr = format(new Date(), 'yyyy-MM-dd');
  const dayOfYear = getDayOfYear(new Date());
  const headline = HEADLINES[dayOfYear % HEADLINES.length];
  const bottomLine = BOTTOM_LINES[dayOfYear % BOTTOM_LINES.length];

  // Entrance animations
  const headerFade = useRef(new Animated.Value(0)).current;
  const headlineFade = useRef(new Animated.Value(0)).current;
  const headlineSlide = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(headlineFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(headlineSlide, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  useEffect(() => {
    async function initToday() {
      setLoading(true);
      try {
        await loadTasks(dbDateStr);
      } catch (e) {
        console.error('[Home] Failed to load tasks:', e);
      } finally {
        setLoading(false);
      }
    }
    initToday();
    const timer = setTimeout(() => setLoading(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading && tasks.length === 0 && profile && session?.user?.id) {
      const newTasks = generateDailyTasks(profile.focus_areas as any);
      const taskRows = newTasks.map(t => ({
        user_id: session.user.id,
        title: t.title,
        area: t.area,
        date: dbDateStr,
        completed: false,
      }));
      supabase.from('tasks').insert(taskRows).then(() => {
        loadTasks(dbDateStr);
        checkStreakReset(session.user.id);
      });
    }
  }, [tasks, loading, profile, session]);

  async function checkStreakReset(uid: string) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = format(yesterday, 'yyyy-MM-dd');
    const { data } = await supabase.from('tasks').select('completed').eq('user_id', uid).eq('date', yStr);
    if (data && data.length > 0) {
      const allDone = data.length === 3 && data.every(d => d.completed);
      if (!allDone && profile && profile.streak > 0) {
        await resetStreak();
      }
    }
  }

  const completedCount = tasks.filter(t => t.completed).length;

  const handleToggle = async (id: string, currentlyCompleted: boolean) => {
    await toggleTask(id, !currentlyCompleted);
    if (!currentlyCompleted && completedCount === 2) {
      await incrementStreak();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerFade }]}>
          <Text style={Typography.subLabel}>{todayStr}</Text>
          <StreakPill streak={profile?.streak || 0} />
        </Animated.View>

        {/* Headline */}
        <Animated.View style={{
          marginTop: 40,
          opacity: headlineFade,
          transform: [{ translateY: headlineSlide }],
        }}>
          <Text style={Typography.subLabel}>MESSAGE FROM PAST YOU</Text>
          <Text style={[Typography.headline, { marginTop: 8, lineHeight: 42 }]}>{headline}</Text>
        </Animated.View>

        {/* Tasks */}
        <View style={{ marginTop: 40 }}>
          {tasks.map((task, idx) => (
            <AnimatedTaskRow
              key={task.id}
              task={task}
              idx={idx}
              onToggle={() => handleToggle(task.id, task.completed)}
            />
          ))}
          {tasks.length > 0 && <Hairline />}
        </View>

        {/* Progress */}
        {tasks.length > 0 && (
          <View style={{ marginTop: 40 }}>
            <ProgressBar current={completedCount} total={3} />
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 12 }}>
              <Text style={Typography.progressFraction}>{completedCount}/3</Text>
              <Text style={[Typography.progressLabel, { marginLeft: 8 }]}>COMPLETE</Text>
            </View>
          </View>
        )}

        {/* Bottom nudge */}
        <Text style={[Typography.taskText, { fontStyle: 'italic', textAlign: 'center', marginTop: 48, color: Colors.text.muted }]}>
          {bottomLine}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
    paddingHorizontal: Layout.padding,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
