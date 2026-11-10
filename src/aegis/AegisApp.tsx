// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { detectAdBlocker } from './utils/adBlockerDetector';
import {
  AthleteProfile,
  DailyCheckIn,
  TaskItem,
  UserTier,
  HabitItem,
  DailyCritique,
  MuscleId,
  MuscleGroupInfo,
  FoodLogItem,
  DailyNutritionTarget,
  BiomarkerData,
  AdaptiveBufferAlert,
  CalendarEvent,
} from './types';
import {
  initialAthlete,
  historicalCheckIns,
  initialTasks,
  initialHabits,
  initialCritique,
  initialMuscles,
  initialBiomarkers,
  initialAdaptiveBufferAlert,
  initialFoodLogs,
  initialNutritionTarget,
  initialCalendarEvents,
} from './data/mockData';
import { Header } from './components/Header';
import { SponsorSidebar } from './components/SponsorSidebar';
import { DailyCheckInView } from './components/DailyCheckInView';
import { BodyMuscleMap } from './components/BodyMuscleMap';
import { FoodScannerView } from './components/FoodScannerView';
import { HabitsView } from './components/HabitsView';
import { ScheduleView } from './components/ScheduleView';
import { CalendarView } from './components/CalendarView';
import { ReportsView } from './components/ReportsView';
import { FloatingAiCoachDock } from './components/FloatingAiCoachDock';
import { ResearcherPortalModal } from './components/ResearcherPortalModal';
import { SmartAlarmModal } from './components/SmartAlarmModal';
import { EconomicsSimulatorModal } from './components/EconomicsSimulatorModal';
import { AiInformationFlowchartModal } from './components/AiInformationFlowchartModal';
import { CompassionateCrisisModal } from './components/CompassionateCrisisModal';
import { ClientAppExportModal } from './components/ClientAppExportModal';
import { PhysiologicalSighPacer } from './components/PhysiologicalSighPacer';
import { SleepArchitectureCard } from './components/SleepArchitectureCard';
import { QuickActionsFloatingBar } from './components/QuickActionsFloatingBar';
import { QuickWorkoutModal } from './components/QuickWorkoutModal';
import { QuickMealModal } from './components/QuickMealModal';
import { WearableApiDocsModal } from './components/WearableApiDocsModal';
import { ScientificSourcesModal } from './components/ScientificSourcesModal';
import { HipaaComplianceCenterModal } from './components/HipaaComplianceCenterModal';
import { LovableMigrationModal } from './components/LovableMigrationModal';
import { NotificationToast } from './components/NotificationToast';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AlarmClock } from 'lucide-react';
import { AccountGate } from './cloud/AccountGate';
import { CloudUserContext, useAccountState } from './cloud/useCloudState';
import { AccountTools } from './cloud/AccountTools';
import { calculateBalanceScore, SCORE_VERSION } from './cloud/recoveryScore';
import { Button } from '@/components/ui/button';
import { StudyGate } from './cloud/StudyGate';
import { localDay } from './cloud/studyDay';
import { ResearchExportScreen } from './cloud/ResearchExportScreen';

function DashboardContent({ user }) {
  const { isDark } = useTheme();
  const [athlete, setAthlete, athleteLoaded] = useAccountState<AthleteProfile>('athlete', {...initialAthlete, id: user.id, name: '', email: '', tier: 'free', dailyMessagesUsed: 0, researchConsentGiven: false});
  const [workouts,setWorkouts,workoutsLoaded]=useAccountState('workouts',[]);
  const [loadError,setLoadError]=useState('');
  useEffect(()=>{const listener=(e:Event)=>setLoadError((e as CustomEvent).detail.error);window.addEventListener('aegis-load-error',listener);return()=>window.removeEventListener('aegis-load-error',listener);},[]);
  const [checkIns, setCheckIns, checkInsLoaded] = useAccountState<DailyCheckIn[]>('checkIns', []);
  const [journals,setJournals,journalsLoaded] = useAccountState<{date:string;text:string}[]>('journals',[]);
  const [tasks, setTasks, tasksLoaded] = useAccountState<TaskItem[]>('tasks', []);
  const [habits, setHabits, habitsLoaded] = useAccountState<HabitItem[]>('habits', []);
  const [critique, setCritique] = useAccountState<DailyCritique>('critique', {...initialCritique, score: 0, headline: 'No review yet', verdict: '', strengths: [], vulnerabilities: [], priorityFix: ''});
  const [muscles, setMuscles] = useAccountState<Record<MuscleId, MuscleGroupInfo>>('muscles', Object.fromEntries(Object.entries(initialMuscles).map(([id,m])=>[id,{...m,sorenessLevel:0,status:'fresh',lastWorkedDate:''}])));
  const [foodLogs, setFoodLogs, foodLogsLoaded] = useAccountState<FoodLogItem[]>('foodLogs', []);
  const [nutritionTarget, setNutritionTarget] = useAccountState<DailyNutritionTarget>('nutritionTarget', initialNutritionTarget);
  const [biomarkers, setBiomarkers] = useAccountState<BiomarkerData>('biomarkers', {...initialBiomarkers, steps:0, restingHeartRate:0, sleepHours:0, sleepEfficiency:0, hrvMs:0, batteryLevel:0, lastSyncTime:'No check-in yet', sourceDevice:'Manual entries'});
  const [adaptiveBufferAlert, setAdaptiveBufferAlert] = useAccountState<AdaptiveBufferAlert>('adaptiveBufferAlert', {...initialAdaptiveBufferAlert,isApproved:true});
  const [calendarEvents, setCalendarEvents, calendarEventsLoaded] = useAccountState<CalendarEvent[]>('calendarEvents', []);

  const [researchAllowed, setResearchAllowed] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('checkin');
  const [isEconomicsOpen, setIsEconomicsOpen] = useState<boolean>(false);
  const [isResearcherPortalOpen, setIsResearcherPortalOpen] = useState<boolean>(false);
  const [isSmartAlarmOpen, setIsSmartAlarmOpen] = useState<boolean>(false);
  const [isAiFlowchartOpen, setIsAiFlowchartOpen] = useState<boolean>(false);
  const [isCrisisModalOpen, setIsCrisisModalOpen] = useState<boolean>(false);
  const [isClientExportOpen, setIsClientExportOpen] = useState<boolean>(false);
  const [isWearableDocsOpen, setIsWearableDocsOpen] = useState<boolean>(false);
  const [isClientMode, setIsClientMode] = useState<boolean>(true);
  const [isGlobalPacerOpen, setIsGlobalPacerOpen] = useState<boolean>(false);
  const [isQuickWorkoutOpen, setIsQuickWorkoutOpen] = useState<boolean>(false);
  const [isQuickMealOpen, setIsQuickMealOpen] = useState<boolean>(false);
  const [isSourcesModalOpen, setIsSourcesModalOpen] = useState<boolean>(false);
  const [isHipaaModalOpen, setIsHipaaModalOpen] = useState<boolean>(false);
  const [isLovableModalOpen, setIsLovableModalOpen] = useState<boolean>(false);
  const [isAdBlockerActive, setIsAdBlockerActive] = useState<boolean>(false);

  // Genuinely detect ad-blockers to protect free tier unit economics
  useEffect(() => {
    let isMounted = true;
    const checkAdBlock = async () => {
      const blocked = await detectAdBlocker();
      if (isMounted) {
        setIsAdBlockerActive(blocked);
      }
    };
    checkAdBlock();

    // Re-check when window regains focus (e.g. user toggles extension)
    window.addEventListener('focus', checkAdBlock);
    return () => {
      isMounted = false;
      window.removeEventListener('focus', checkAdBlock);
    };
  }, [athlete.tier]);

  const handleRecheckAdBlocker = async () => {
    const blocked = await detectAdBlocker(true);
    setIsAdBlockerActive(blocked);
  };

  // Latest PRS score
  const latestCheckIn = checkIns[checkIns.length - 1];
  const latestPrs = latestCheckIn ? latestCheckIn.prs : 0;

  // Handle tier switch
  const handleToggleTier = (newTier: UserTier) => {
    setAthlete((prev) => ({
      ...prev,
      tier: newTier,
    }));
  };

  // Handle incrementing daily message usage
  const handleUseMessage = () => {
    setAthlete((prev) => ({
      ...prev,
      dailyMessagesUsed: prev.dailyMessagesUsed + 1,
    }));
  };

  // Handle saving new check-in
  const handleSaveCheckIn = (newCheckIn: DailyCheckIn) => {
    setCheckIns((prev) => {
      // Remove any existing entry for this date or id so the newest check-in is always at the end
      const filtered = prev.filter((c) => c.date !== newCheckIn.date && c.id !== newCheckIn.id);
      return [...filtered, newCheckIn];
    });

    // Synchronize biomarkers with the new check-in and Laurent PRS
    const batteryCalc = Math.round(
      Math.min(100, Math.max(20, (newCheckIn.prs / 10) * 80 + (newCheckIn.sleepHours / 8) * 20))
    );
    setBiomarkers((prev) => ({
      ...prev,
      sleepHours: newCheckIn.sleepHours,
      batteryLevel: batteryCalc,
      lastSyncTime: `Logged check-in · Daily Balance: ${newCheckIn.prs}/10`,
    }));
  };

  // Handle updating sleep hours & restorative quality (recalculates Laurent et al. PRS and body battery)
  const handleUpdateSleep = (hours: number, quality: number) => {
    const prevCheckIn = checkIns[checkIns.length - 1];
    const cognitive = prevCheckIn?.academicStress ?? 4;
    const soreness = prevCheckIn?.muscleSoreness ?? 3;
    const mood = prevCheckIn?.moodRating ?? 7;
    const newPrs = calculateBalanceScore({sleepHours:hours,sleepQuality:quality,academicStress:cognitive,muscleSoreness:soreness,moodRating:mood,boundaryIntegrity:prevCheckIn?.boundaryIntegrity ?? 7});

    // 2. Body battery recalculation from restorative sleep
    const newBattery = Math.round(
      Math.min(100, Math.max(25, (hours / 8.0) * 55 + quality * 4.5))
    );

    setBiomarkers((prev) => ({
      ...prev,
      sleepHours: hours,
      batteryLevel: newBattery,
      lastSyncTime: `Calibrated with ${hours}h sleep (${quality}/10 quality) · Balance score updated`,
    }));

    // 3. Update or append latest check-in with new sleep and new Laurent PRS
    setCheckIns((prev) => {
      const todayStr = localDay();
      const lastIndex = prev.length - 1;
      if (lastIndex >= 0 && prev[lastIndex].date === todayStr) {
        const updatedList = [...prev];
        updatedList[lastIndex] = {
          ...updatedList[lastIndex],
          sleepHours: hours,
          sleepQuality: quality,
          prs: newPrs,
          scoreVersion: SCORE_VERSION,
          boundaryIntegrity: prevCheckIn?.boundaryIntegrity ?? 7,
        };
        return updatedList;
      }
      return [...prev,
        {
          id: 'chk-' + Date.now(),
          date: todayStr,
          prs: newPrs,
          scoreVersion: SCORE_VERSION,
          boundaryIntegrity: prevCheckIn?.boundaryIntegrity ?? 7,
          sleepHours: hours,
          sleepQuality: quality,
          academicStress: cognitive,
          trainingIntensityRpe: 6,
          muscleSoreness: soreness,
          moodRating: mood,
          journalText: '',
          prescriptions: ['Paced schedule aligned with current sleep recharge'],
        },
      ];
    });
  };

  // Handle updating muscle status
  const handleUpdateMuscle = (id: MuscleId, updated: Partial<MuscleGroupInfo>) => {
    setMuscles((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        ...updated,
      },
    }));
  };

  // Handle adding new food log
  const handleAddFoodLog = (newFood: FoodLogItem) => {
    setFoodLogs((prev) => [newFood, ...prev]);

    // If food has calories & protein, recharge battery slightly
    setBiomarkers((prev) => ({
      ...prev,
      batteryLevel: Math.min(100, prev.batteryLevel + 3),
      lastSyncTime: 'Refuel logged · Battery recharged +3%',
    }));
  };

  // Handle refreshing biomarkers
  const handleRefreshBiomarkers = () => {
    setBiomarkers((prev) => ({
      ...prev,
      batteryLevel: Math.min(100, Math.max(20, prev.batteryLevel)),
      lastSyncTime: 'Manual entries only — no device connected',
    }));
  };

  // Handle approving adaptive buffer
  const handleApproveAdaptiveBuffer = (alertId: string) => {
    setAdaptiveBufferAlert((prev) => ({
      ...prev,
      isApproved: true,
    }));

    // Shift morning tasks by 20 minutes
    setTasks((prev) =>
      prev.map((t, idx) => {
        if (idx === 0) {
          return {
            ...t,
            startTime: '06:10',
            note: 'Shifted 20m earlier by Adaptive Buffer to protect against Thursday crunch.',
          };
        }
        return t;
      })
    );
  };

  // Handle adding calendar event
  const handleAddCalendarEvent = (event: CalendarEvent) => {
    setCalendarEvents((prev) => [...prev, event]);
  };

  // Handle applying smart alarm wakeup time to schedule
  const handleApplyWakeupToSchedule = (wakeTime: string) => {
    setTasks((prev) =>
      prev.map((t, idx) => {
        if (idx === 0) {
          return {
            ...t,
            note: `Aligned with 90-minute sleep cycle wakeup at ${wakeTime}. Waking in Light Sleep to eliminate sleep inertia!`,
          };
        }
        return t;
      })
    );
  };

  // Handle logging workout directly from muscle map
  const handleLogWorkoutForMuscle = (muscleId: MuscleId, details?: {workoutType:string;durationMinutes:number;rpe:number;notes:string}) => {
    const muscle = muscles[muscleId];
    // Mark as worked
    handleUpdateMuscle(muscleId, {
      status: 'worked',
      sorenessLevel: Math.min(10, muscle.sorenessLevel + 3),
      lastWorkedDate: localDay(),
    });

    // Add task
    const newTask: TaskItem = {
      id: 'task-work-' + Date.now(),
      title: `${muscle.commonName} Training Session`,
      category: 'training',
      startTime: '17:00',
      durationMinutes: details?.durationMinutes ?? 45,
      estimatedFriction: 'medium',
      isCompleted: true,
      isPostponed: false,
      targetMuscles: [muscleId],
      note: `Targeted ${muscle.commonName} (${muscle.recommendedExercises[0] || 'exercises'}).`,
    };
    setTasks((prev) => [...prev, newTask]);

    // Add calendar event
    const newCalEvent: CalendarEvent = {
      id: 'cal-work-' + Date.now(),
      date: localDay(),
      title: `${muscle.commonName} Session`,
      category: 'workout',
      time: '17:00',
      durationMinutes: details?.durationMinutes ?? 45,
      completed: true,
      musclesWorked: [muscleId],
    };
    handleAddCalendarEvent(newCalEvent);
    setWorkouts(prev=>[...prev,{id:crypto.randomUUID(),date:localDay(),muscleId,workoutType:details?.workoutType??'Training session',durationMinutes:details?.durationMinutes??45,rpe:details?.rpe??null,notes:details?.notes??''}]);
  };

  // Handle saving workout from the omnipresent Quick Actions floating bar
  const handleSaveQuickWorkout = (data: {
    muscleId: MuscleId;
    workoutType: string;
    durationMinutes: number;
    rpe: number;
    notes: string;
  }) => {
    handleLogWorkoutForMuscle(data.muscleId,data);
    setBiomarkers((prev) => ({
      ...prev,
      batteryLevel: Math.max(12, prev.batteryLevel - Math.round(data.rpe * 1.4)),
      lastSyncTime: `Workout logged (${data.workoutType}) · Exertion synced`,
    }));
  };

  if(loadError)return <div className="p-8 bg-background text-foreground space-y-4"><p role="alert">Your saved entries couldn’t load. {loadError}</p><Button onClick={()=>window.location.reload()}>Try again</Button></div>;
  if (!athleteLoaded || !workoutsLoaded || !checkInsLoaded || !journalsLoaded || !tasksLoaded || !habitsLoaded || !foodLogsLoaded || !calendarEventsLoaded) return <div className="p-8 bg-background text-foreground">Loading your saved logs…</div>;

  return (
    <div
      className={`min-h-screen transition-colors duration-200 flex flex-col font-sans ${
        isDark
          ? 'bg-[#161A1D] text-[#EAECEE] selection:bg-[#61876E]/30 selection:text-[#9ECBB0]'
          : 'bg-[#FBF9F6] text-[#1A2129] selection:bg-[#3C6255]/20 selection:text-[#28443B]'
      }`}
    >
      <AccountTools userId={user.id} onResearch={()=>setIsResearcherPortalOpen(true)} onAccess={setResearchAllowed}/>
      {/* Top Header */}
      <Header
        athlete={athlete}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onToggleTier={handleToggleTier}
        onOpenResearcherPortal={() => setIsResearcherPortalOpen(true)}
        onOpenSmartAlarm={() => setIsSmartAlarmOpen(true)}
        onOpenAiFlowchart={() => setIsAiFlowchartOpen(true)}
        onOpenCrisisModal={() => setIsCrisisModalOpen(true)}
        onOpenClientExport={() => setIsClientExportOpen(true)}
        onOpenWearableDocs={() => setIsWearableDocsOpen(true)}
        onOpenSourcesModal={() => setIsSourcesModalOpen(true)}
        onOpenHipaaModal={() => setIsHipaaModalOpen(true)}
        isClientMode={isClientMode}
        onToggleClientMode={(val) => researchAllowed && setIsClientMode(val)}
        researchAllowed={researchAllowed}
        latestPrs={latestPrs}
        batteryLevel={biomarkers.batteryLevel}
      />

      {/* Main Content Layout with Regular-sized Sponsor Sidebar */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28">
        <div className="flex gap-8">
          
          {/* Main Active Tab Screen */}
          <main className="flex-1 min-w-0">
            {activeTab === 'checkin' && (
              <DailyCheckInView
                journalText={journals.find(j=>j.date===localDay())?.text ?? ''}
                onSaveJournal={text=>setJournals(prev=>[...prev.filter(j=>j.date!==localDay()),{date:localDay(),text}])}
                onSaveCheckIn={handleSaveCheckIn}
                latestCheckIn={latestCheckIn}
                biomarkers={biomarkers}
                onRefreshBiomarkers={handleRefreshBiomarkers}
                adaptiveBufferAlert={adaptiveBufferAlert}
                onApproveAdaptiveBuffer={handleApproveAdaptiveBuffer}
                onOpenSmartAlarm={() => setIsSmartAlarmOpen(true)}
                onTriggerCrisisModal={() => setIsCrisisModalOpen(true)}
                onNavigateToReports={() => setActiveTab('reports')}
                onNavigateToSleepTab={() => setActiveTab('sleep')}
                tier={athlete.tier}
              />
            )}

            {activeTab === 'sleep' && (
              <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
                <div
                  className={`border rounded-[12px] p-6 transition-colors duration-200 ${
                    isDark
                      ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                      : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                            isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                          }`}
                        >
                          Sleep & Nighttime Recovery
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-[4px] border font-sans font-medium ${
                            isDark
                              ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                              : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                          }`}
                        >
                          90-Min Sleep Cycles
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-serif font-normal tracking-tight flex items-center gap-3">
                        Sleep & Nighttime Rest
                      </h2>
                      <p className="text-xs sm:text-sm opacity-70 mt-1.5 max-w-2xl leading-relaxed font-sans">
                        Sleep in natural 90-minute cycles so you wake up refreshed without morning grogginess, recharge your body, and keep your mind clear.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsSmartAlarmOpen(true)}
                      className={`px-3.5 py-2 rounded-[8px] border text-xs font-sans font-medium flex items-center gap-2 transition cursor-pointer shrink-0 ${
                        isDark
                          ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462] hover:border-[#524B38]'
                          : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26] hover:border-[#DEC7A2]'
                      }`}
                    >
                      <AlarmClock className="w-3.5 h-3.5" />
                      <span>Smart 90-Min Alarm</span>
                    </button>
                  </div>
                </div>

                <SleepArchitectureCard
                  sleepHours={latestCheckIn?.sleepHours ?? biomarkers.sleepHours}
                  sleepQuality={latestCheckIn?.sleepQuality ?? 8}
                  onOpenSmartAlarm={() => setIsSmartAlarmOpen(true)}
                  onUpdateSleep={handleUpdateSleep}
                />
              </div>
            )}

            {activeTab === 'muscles' && (
              <BodyMuscleMap
                muscles={muscles}
                onUpdateMuscle={handleUpdateMuscle}
                onLogWorkoutForMuscle={handleLogWorkoutForMuscle}
                onAcceptRoutine={(newTasks, newEvents) => {
                  setTasks((prev) => [...prev, ...newTasks]);
                  setCalendarEvents((prev) => [...prev, ...newEvents]);
                }}
              />
            )}

            {activeTab === 'food' && (
              <FoodScannerView
                foodLogs={foodLogs}
                targets={nutritionTarget}
                onAddFoodLog={handleAddFoodLog}
                onWaterLogged={(amountOz) => {
                  setBiomarkers((prev) => ({
                    ...prev,
                    batteryLevel: Math.min(100, prev.batteryLevel + 1),
                    lastSyncTime: `Hydration logged (+${amountOz} oz) · Battery recharged`,
                  }));
                }}
              />
            )}

            {activeTab === 'habits' && (
              <HabitsView
                habits={habits}
                onUpdateHabits={setHabits}
                critique={critique}
                onUpdateCritique={setCritique}
                prs={latestPrs}
                tasks={tasks}
                journalText={latestCheckIn?.journalText || ''}
              />
            )}

            {activeTab === 'schedule' && (
              <div className="space-y-6">
                <p className="text-sm text-muted-foreground">Google Calendar is not connected. Tasks are saved to your Aegis account.</p>
                <ScheduleView
                  tasks={tasks}
                  prs={latestPrs}
                  onUpdateTasks={setTasks}
                />
              </div>
            )}

            {activeTab === 'calendar' && (<>
              <p className="mb-4 text-sm text-muted-foreground">Google Calendar is not connected. Workspace Calendar setup is still needed.</p>
              <CalendarView events={calendarEvents} onAddEvent={handleAddCalendarEvent} onToggleEventComplete={id=>setCalendarEvents(prev=>prev.map(e=>e.id===id?{...e,completed:!e.completed}:e))}/>
            </>)}

            {activeTab === 'reports' && (
              <ReportsView
                researchAllowed={researchAllowed}
                checkIns={checkIns}
                critique={critique}
                habits={habits}
                foodLogs={foodLogs}
                biomarkers={biomarkers}
                onOpenCrisisModal={() => setIsCrisisModalOpen(true)}
                onOpenBreathingPacer={() => setIsGlobalPacerOpen(true)}
                onOpenHipaaModal={() => setIsHipaaModalOpen(true)}
              />
            )}
          </main>

          {/* Regular-Sized Sponsor Sidebar (Free Tier Ad Unit, removed on Pro) */}
          <SponsorSidebar
            tier={athlete.tier}
            onUpgradeToPro={() => handleToggleTier('pro')}
            onOpenEconomics={() => setIsEconomicsOpen(true)}
            isClientMode={isClientMode}
            isAdBlockerActive={isAdBlockerActive}
            onRecheckAdBlocker={handleRecheckAdBlocker}
          />
        </div>
      </div>

      {/* Omnipresent Floating Quick Actions Menu Bar (Log Workout, Log Meal, Breathing Pacer from any tab) */}
      <QuickActionsFloatingBar
        onOpenWorkout={() => setIsQuickWorkoutOpen(true)}
        onOpenMeal={() => setIsQuickMealOpen(true)}
        onOpenBreathingPacer={() => setIsGlobalPacerOpen(true)}
      />

      {/* Omnipresent Floating Bottom AI Load Coach Dock (Follows user across every tab) */}
      <FloatingAiCoachDock
        athlete={athlete}
        latestCheckIn={latestCheckIn}
        tasks={tasks}
        biomarkers={biomarkers}
        onUseMessage={handleUseMessage}
        onUpgradeToPro={() => handleToggleTier('pro')}
        onOpenAiFlowchart={isClientMode ? undefined : () => setIsAiFlowchartOpen(true)}
        onOpenCrisisModal={() => setIsCrisisModalOpen(true)}
        isAdBlockerActive={isAdBlockerActive}
        onRecheckAdBlocker={handleRecheckAdBlocker}
      />

      {/* Footer */}
      <footer
        className={`border-t py-8 text-xs text-center mb-12 transition-colors ${
          isDark
            ? 'border-[#2B323A] bg-[#161A1D] text-[#8A95A0]'
            : 'border-[#EFECE6] bg-[#FBF9F6] text-[#637080]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className={`font-serif font-medium ${isDark ? 'text-[#EAECEE]' : 'text-[#1A2129]'}`}>
              Aegis
            </span>
            <span className="opacity-40">·</span>
            <span className="opacity-80">
Built by a student-athlete, for student-athletes.
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            {!isClientMode && (
              <>
                <button
                  onClick={() => setIsResearcherPortalOpen(true)}
                  className={`transition flex items-center gap-1 cursor-pointer ${
                    isDark ? 'hover:text-[#61876E]' : 'hover:text-[#3C6255]'
                  }`}
                >
                  <span>Research study</span>
                  {athlete.researchConsentGiven && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-[4px] border ${
                        isDark
                          ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                          : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                      }`}
                    >
                      Joined
                    </span>
                  )}
                </button>
                <span className="opacity-40">·</span>
              </>
            )}
            <button
              onClick={() => setIsCrisisModalOpen(true)}
              className="text-[#E57373] hover:underline transition flex items-center gap-1 font-medium cursor-pointer"
            >
              <span>In crisis? Call or text 988</span>
            </button>
          </div>
        </div>
      </footer>

      {/* AI Information Flowchart & Sources Modal */}
      <AiInformationFlowchartModal
        isOpen={isAiFlowchartOpen}
        onClose={() => setIsAiFlowchartOpen(false)}
      />

      {/* Compassionate Crisis & 988 Lifeline Modal */}
      <CompassionateCrisisModal
        isOpen={isCrisisModalOpen}
        onClose={() => setIsCrisisModalOpen(false)}
        onOpenBreathingPacer={() => setIsGlobalPacerOpen(true)}
      />

      {/* Standalone Client App Export & Architecture Modal */}
      <ClientAppExportModal
        isOpen={isClientExportOpen}
        onClose={() => setIsClientExportOpen(false)}
        isClientMode={isClientMode}
        onToggleClientMode={(val) => researchAllowed && setIsClientMode(val)}
      />

      {/* Standalone Stanford Physiological Sigh Breathwork Modal */}
      <PhysiologicalSighPacer
        isOpen={isGlobalPacerOpen}
        onClose={() => setIsGlobalPacerOpen(false)}
      />

      {/* Researcher Portal Modal for BSMD Data Analysis & Export */}
      {researchAllowed && <ResearchExportScreen
        isOpen={isResearcherPortalOpen}
        onClose={() => setIsResearcherPortalOpen(false)}
        checkIns={checkIns}
        researchConsentGiven={athlete.researchConsentGiven}
        onToggleConsent={(val) =>
          setAthlete((prev) => ({ ...prev, researchConsentGiven: val }))
        }
        onOpenWearableDocs={() => setIsWearableDocsOpen(true)}
        onOpenHipaaModal={() => setIsHipaaModalOpen(true)}
      />}

      {/* Smart Alarm & 90-Minute Sleep Cycle Modal */}
      <SmartAlarmModal
        isOpen={isSmartAlarmOpen}
        onClose={() => setIsSmartAlarmOpen(false)}
        biomarkers={biomarkers}
        onApplyWakeupToSchedule={handleApplyWakeupToSchedule}
      />

      {/* Unit Economics & Ad Breakeven Calculator Modal */}
      <EconomicsSimulatorModal
        isOpen={isEconomicsOpen}
        onClose={() => setIsEconomicsOpen(false)}
      />

      {/* Quick Workout Logger Modal (Any Tab Access) */}
      <QuickWorkoutModal
        isOpen={isQuickWorkoutOpen}
        onClose={() => setIsQuickWorkoutOpen(false)}
        muscles={muscles}
        onSaveWorkout={handleSaveQuickWorkout}
      />

      {/* Quick Meal & Refuel Logger Modal (Any Tab Access) */}
      <QuickMealModal
        isOpen={isQuickMealOpen}
        onClose={() => setIsQuickMealOpen(false)}
        onSaveMeal={handleAddFoodLog}
      />

      {/* Simulated Push Notification Toast (Top-Right Gentle Alerts) */}
      <NotificationToast onNavigateTab={setActiveTab} />

      {/* Technical Specifications: Wearable APIs (Garmin / Apple), Privacy & Google Cloud Keys */}
      <WearableApiDocsModal
        isOpen={isWearableDocsOpen}
        onClose={() => setIsWearableDocsOpen(false)}
      />

      {/* Complete Scientific Sources, OpenStax 2e & .gov Clinical Evidence Base */}
      <ScientificSourcesModal
        isOpen={isSourcesModalOpen}
        onClose={() => setIsSourcesModalOpen(false)}
      />

      {/* HIPAA Guidelines & Supabase Certification Center */}
      <HipaaComplianceCenterModal
        isOpen={isHipaaModalOpen}
        onClose={() => setIsHipaaModalOpen(false)}
        checkIns={checkIns}
      />

      {/* Lovable.dev Project Migration & Sync Modal */}
      <LovableMigrationModal
        isOpen={isLovableModalOpen}
        onClose={() => setIsLovableModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AccountGate>{user => <StudyGate key={user.id} userId={user.id}><CloudUserContext.Provider value={user.id}><DashboardContent key={user.id} user={user}/></CloudUserContext.Provider></StudyGate>}</AccountGate>
      </NotificationProvider>
    </ThemeProvider>
  );
}

