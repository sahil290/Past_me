import { FocusArea } from '../store/useStore';

export const TASK_BANK: Record<FocusArea, string[]> = {
  Fitness: [
    'Do 20 pushups',
    'Walk 10 minutes',
    'Do 15 squats',
    'Stretch for 5 minutes',
  ],
  Money: [
    'Work 30 minutes on income skill',
    'Track all expenses today',
    'Research one income opportunity',
    'Cut one unnecessary expense',
  ],
  Discipline: [
    'No social media for 2 hours',
    'Wake up early tomorrow — set alarm now',
    'Complete your hardest task first',
    'Sit with discomfort for 10 minutes — no phone',
  ],
  Learning: [
    'Study for 20 minutes',
    'Read 5 pages',
    'Watch one educational video and take notes',
    'Write down 3 things you learned this week',
  ],
  Social: [
    'Talk to 1 new person today',
    'Message a friend you\'ve been avoiding',
    'Make one genuine compliment',
    'Have a real conversation without checking your phone',
  ],
};

function getRandom<T>(arr: T[], exclude?: T[]): T {
  const available = exclude ? arr.filter((i) => !exclude.includes(i)) : arr;
  if (available.length === 0) return arr[Math.floor(Math.random() * arr.length)];
  return available[Math.floor(Math.random() * available.length)];
}

export function generateDailyTasks(focusAreas: FocusArea[], previousTasks: string[] = []): { title: string; area: FocusArea }[] {
  const tasks: { title: string; area: FocusArea }[] = [];
  
  if (!focusAreas || focusAreas.length === 0) return tasks;

  if (focusAreas.length === 1) {
    const area = focusAreas[0];
    const picked: string[] = [];
    for (let i = 0; i < 3; i++) {
        const t = getRandom(TASK_BANK[area], [...previousTasks, ...picked]);
        picked.push(t);
        tasks.push({ title: t, area });
    }
  } else if (focusAreas.length >= 2) {
    const primary = focusAreas[0];
    const secondary = focusAreas[1];
    
    const task1 = getRandom(TASK_BANK[primary], previousTasks);
    const task2 = getRandom(TASK_BANK[secondary], previousTasks);
    const task3 = getRandom(TASK_BANK[primary], [task1, ...previousTasks]);
    
    tasks.push({ title: task1, area: primary });
    tasks.push({ title: task2, area: secondary });
    tasks.push({ title: task3, area: primary });
  }

  return tasks;
}
