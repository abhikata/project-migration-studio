export type UserTier = 'free' | 'pro';

export type BurnoutRiskTier = 'optimal' | 'mild_strain' | 'elevated_warning' | 'critical_deload';

export interface AthleteProfile {
  id: string;
  name: string;
  email: string;
  sport: string;
  level: string; // e.g., 'Varsity / Pre-Med Student'
  academicMajor: string;
  tier: UserTier;
  dailyMessagesUsed: number;
  dailyMessagesLimit: number;
  lastResetDate: string;
  researchConsentGiven: boolean; // Voluntary agreement for BSMD research study
}

export interface ScientificSource {
  id: string;
  name: string;
  authorOrInstitution: string;
  domain: 'positive_psychology' | 'crisis_lifeline' | 'relationship_grief' | 'cognitive_burnout' | 'sports_anatomy' | 'sleep_neurobiology';
  citation: string;
  relevance: string;
  url?: string;
  isEmergencyHotline?: boolean;
}

export type StressCategory =
  | 'crisis'
  | 'happy_thriving'
  | 'happy_flourishing'
  | 'crisis_suicidal'
  | 'relationship_breakup'
  | 'work_burnout'
  | 'academic_pressure'
  | 'athletic_overtraining'
  | 'general_strain'
  | string;

export interface DailyCheckIn {
  id: string;
  date: string;
  prs: number; // Perceived Recovery Score (1 - 10)
  boundaryIntegrity?: number;
  scoreVersion?: string;
  sleepHours: number;
  sleepQuality: number; // 1 - 10
  academicStress: number; // 1 - 10 (Work, Study & Life Stress)
  trainingIntensityRpe: number; // Rate of Perceived Exertion (1 - 10)
  muscleSoreness: number; // 1 - 10
  moodRating: number; // 1 - 10
  journalText: string;
  sentimentValence?: number; // -1.0 to 1.0
  burnoutRiskTier?: BurnoutRiskTier;
  prescriptions?: string[];
  psychologicalMarkers?: string[];
  clinicalRecoveryScore?: number;
  stressCategory?: StressCategory;
  isCrisisDetected?: boolean;
  sourcesUsed?: ScientificSource[];
}

export type TaskCategory = 'training' | 'academic' | 'recovery' | 'essential';

export interface TaskItem {
  id: string;
  title: string;
  category: TaskCategory;
  startTime: string; // "14:30"
  durationMinutes: number;
  actualDurationMinutes?: number;
  estimatedFriction: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  isPostponed: boolean;
  note?: string;
  targetMuscles?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  modelUsed?: string;
  contextAttached?: boolean;
}

export type HabitCategory = 'recovery' | 'mental' | 'training' | 'nutrition' | 'focus';

export interface HabitItem {
  id: string;
  title: string;
  category: HabitCategory;
  targetDescription: string;
  streak: number;
  isCompletedToday: boolean;
  xpReward: number;
}

export interface DailyCritique {
  score: number;
  headline: string;
  verdict: string;
  strengths: string[];
  vulnerabilities: string[];
  priorityFix: string;
  timestamp: string;
}

// -------------------------------------------------------------
// Human Body Muscle System (Rice University OpenStax Anatomy)
// -------------------------------------------------------------
export type MuscleId =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'core'
  | 'upper_back'
  | 'lower_back'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export interface MuscleGroupInfo {
  id: MuscleId;
  commonName: string; // Everyday English (e.g., "Chest", "Front of Arms")
  formalName: string; // Rice OpenStax Reference (e.g., "Pectoralis Major")
  view: 'front' | 'back' | 'both';
  sorenessLevel: number; // 0 - 10
  status: 'fresh' | 'worked' | 'sore' | 'recovering';
  lastWorkedDate: string;
  recommendedExercises: string[];
  refuelAdvice: string;
}

// -------------------------------------------------------------
// Food Scanner & Metabolic Tracking
// -------------------------------------------------------------
export interface FoodLogItem {
  id: string;
  name: string;
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fat: number; // in grams
  timestamp: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'pre-workout' | 'post-workout';
  metabolicImpact: string; // Plain English timing & effect
  glycemicIndex: 'low' | 'moderate' | 'high';
  estimatedPortion: string;
}

export interface DailyNutritionTarget {
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
}

// -------------------------------------------------------------
// Silent Biomarker Synthesis (Backend pulls wearable data)
// -------------------------------------------------------------
export interface BiomarkerData {
  steps: number;
  restingHeartRate: number; // RHR in bpm
  sleepHours: number;
  sleepEfficiency: number; // Percentage (e.g., 88%)
  hrvMs: number; // Heart Rate Variability in ms
  batteryLevel: number; // 0 - 100% glowing circle
  batteryStatus: 'drained' | 'low' | 'moderate' | 'high' | 'peak';
  lastSyncTime: string;
  sourceDevice: string; // "Apple Watch Ultra", "Garmin Forerunner", "Phone Pedometer"
}

// -------------------------------------------------------------
// Adaptive Buffer (Proactive Schedule Protection)
// -------------------------------------------------------------
export interface AdaptiveBufferAlert {
  id: string;
  dayDetected: string; // e.g. "Thursday"
  title: string;
  message: string;
  shiftMinutes: number; // e.g. 20 min head start
  isApproved: boolean;
  suggestedAction: string;
}

// -------------------------------------------------------------
// Calendar Events
// -------------------------------------------------------------
export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: 'workout' | 'study' | 'recovery' | 'meal';
  time: string;
  durationMinutes: number;
  completed?: boolean;
  notes?: string;
  musclesWorked?: MuscleId[];
}

// -------------------------------------------------------------
// Smart Alarm & 90-Minute Sleep Cycle System (Anti-Sleep Inertia)
// -------------------------------------------------------------
export interface SleepCycleOption {
  cycles: number; // 4, 5, 6
  durationHours: number; // 6.0, 7.5, 9.0
  wakeTime: string; // e.g. "06:14 AM"
  bedTime: string; // e.g. "10:44 PM"
  isRecommended: boolean;
  recoveryGrade: 'optimal' | 'standard' | 'minimal';
  inertialRisk: 'very_low' | 'low' | 'moderate';
  physiologicalBenefit: string;
}

export interface SmartAlarmConfig {
  id: string;
  isEnabled: boolean;
  mode: 'sleep_now' | 'plan_bedtime' | 'plan_wake';
  targetBedtime: string; // "22:45"
  targetWakeTime: string; // "06:30"
  selectedCycles: number; // 5 cycles (7.5 hours)
  sleepLatencyMinutes: number; // 14 min average time to fall asleep
  smartWakeWindowMinutes: number; // 15 min gentle window
  chimeSound: 'solfeggio_528' | 'gentle_dawn' | 'binaural_rest' | 'ambient_chime';
  preventInertiaExplanation: string;
}

// -------------------------------------------------------------
// Push Notifications & Reminders
// -------------------------------------------------------------
export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'checkin' | 'work' | 'sleep' | 'habit' | 'hydration';
  timestamp: string;
  read: boolean;
  actionTab?: string;
  actionLabel?: string;
}

// -------------------------------------------------------------
// Hydration Tracking
// -------------------------------------------------------------
export interface WaterLogItem {
  id: string;
  amountMl: number;
  timestamp: string;
  note?: string;
}

// -------------------------------------------------------------
// Consistency Tracker
// -------------------------------------------------------------
export interface ConsistencyStreakData {
  checkInStreak: number;
  journalStreak: number;
  totalDaysLogged: number;
  lastLoggedDate: string;
  history: {
    date: string;
    dayLabel: string;
    checkInCompleted: boolean;
    journalCompleted: boolean;
  }[];
}



