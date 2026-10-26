import React, { useState } from 'react';
import { FoodLogItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Utensils, X, CheckCircle2, Plus } from 'lucide-react';

interface QuickMealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveMeal: (meal: FoodLogItem) => void;
}

const MEAL_PRESETS = [
  {
    name: 'Protein Shake with Milk',
    mealType: 'post-workout' as const,
    calories: 220,
    protein: 32,
    carbs: 6,
    fat: 3,
    metabolicImpact: 'Fast protein to help rebuild muscle fibers after exercise.',
    glycemicIndex: 'low' as const,
    portion: '1 scoop with milk',
    icon: '🥤',
  },
  {
    name: 'Grilled Chicken, Rice & Greens',
    mealType: 'dinner' as const,
    calories: 620,
    protein: 48,
    carbs: 65,
    fat: 12,
    metabolicImpact: 'Clean carbohydrates and lean protein for sustained recovery.',
    glycemicIndex: 'moderate' as const,
    portion: 'Chicken breast with 1.5 cups rice and vegetables',
    icon: '🍗',
  },
  {
    name: 'Greek Yogurt, Blueberries & Honey',
    mealType: 'snack' as const,
    calories: 240,
    protein: 24,
    carbs: 28,
    fat: 4,
    metabolicImpact: 'Slow-digesting protein and healthy berries for evening recovery.',
    glycemicIndex: 'low' as const,
    portion: '1 cup Greek yogurt with berries',
    icon: '🥣',
  },
  {
    name: 'Eggs, Toast & Smoked Salmon',
    mealType: 'breakfast' as const,
    calories: 490,
    protein: 34,
    carbs: 32,
    fat: 22,
    metabolicImpact: 'Healthy omega fats and steady morning energy without a crash.',
    glycemicIndex: 'low' as const,
    portion: '2 eggs with salmon and toast',
    icon: '🥑',
  },
  {
    name: 'Steak & Roasted Sweet Potato',
    mealType: 'dinner' as const,
    calories: 680,
    protein: 52,
    carbs: 55,
    fat: 18,
    metabolicImpact: 'Iron and clean carbs to replenish your physical energy reserves.',
    glycemicIndex: 'moderate' as const,
    portion: 'Steak with 1 sweet potato',
    icon: '🥩',
  },
];

export const QuickMealModal: React.FC<QuickMealModalProps> = ({
  isOpen,
  onClose,
  onSaveMeal,
}) => {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');
  const [mealName, setMealName] = useState('');
  const [mealType, setMealType] = useState<FoodLogItem['mealType']>('post-workout');
  const [calories, setCalories] = useState(450);
  const [protein, setProtein] = useState(35);
  const [carbs, setCarbs] = useState(45);
  const [fat, setFat] = useState(12);
  const [portion, setPortion] = useState('1 standard serving');
  const [loggedSuccess, setLoggedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSelectPreset = (preset: typeof MEAL_PRESETS[0]) => {
    const item: FoodLogItem = {
      id: 'meal-' + Date.now(),
      name: preset.name,
      calories: preset.calories,
      protein: preset.protein,
      carbs: preset.carbs,
      fat: preset.fat,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mealType: preset.mealType,
      metabolicImpact: preset.metabolicImpact,
      glycemicIndex: preset.glycemicIndex,
      estimatedPortion: preset.portion,
    };

    onSaveMeal(item);
    setLoggedSuccess(true);
    setTimeout(() => {
      setLoggedSuccess(false);
      onClose();
    }, 1200);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim()) return;

    const item: FoodLogItem = {
      id: 'meal-' + Date.now(),
      name: mealName.trim(),
      calories: Number(calories) || 300,
      protein: Number(protein) || 20,
      carbs: Number(carbs) || 30,
      fat: Number(fat) || 10,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mealType,
      metabolicImpact: `Provides ${protein}g protein for recovery and ${calories} kcal fuel.`,
      glycemicIndex: carbs > 50 ? 'high' : carbs > 25 ? 'moderate' : 'low',
      estimatedPortion: portion.trim() || '1 serving',
    };

    onSaveMeal(item);
    setLoggedSuccess(true);
    setTimeout(() => {
      setLoggedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className={`border rounded-[12px] max-w-xl w-full p-6 sm:p-7 shadow-2xl relative max-h-[90vh] overflow-y-auto ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-[6px] opacity-60 hover:opacity-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-inherit">
          <div
            className={`w-10 h-10 rounded-[8px] border flex items-center justify-center shrink-0 ${
              isDark
                ? 'bg-[#243028] border-[#2E3D33] text-[#61876E]'
                : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
            }`}
          >
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Quick Action
              </span>
              <span className="text-slate-400 text-xs">·</span>
              <span className="text-xs font-sans opacity-60">Log Fuel</span>
            </div>
            <h3 className="text-xl font-serif font-normal tracking-tight">
              Log Meal & Nutrition
            </h3>
          </div>
        </div>

        {loggedSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
            <div
              className={`w-12 h-12 rounded-full border flex items-center justify-center animate-bounce ${
                isDark
                  ? 'bg-[#243028] border-[#2E3D33] text-[#749C82]'
                  : 'bg-[#EBF1EE] border-[#DCE5E0] text-[#3C6255]'
              }`}
            >
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-serif font-normal">Meal Logged</h4>
            <p className="text-xs font-sans opacity-70 max-w-sm">
              Added to your daily nutrition log and refreshed your energy battery.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Tab switch: Presets vs Custom */}
            <div
              className={`flex items-center gap-1 p-1 rounded-[8px] border ${
                isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveTab('presets')}
                className={`flex-1 py-1.5 text-xs font-sans font-medium rounded-[6px] transition cursor-pointer text-center ${
                  activeTab === 'presets'
                    ? isDark
                      ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                      : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                Quick Presets
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('custom')}
                className={`flex-1 py-1.5 text-xs font-sans font-medium rounded-[6px] transition cursor-pointer text-center ${
                  activeTab === 'custom'
                    ? isDark
                      ? 'bg-[#243028] text-[#749C82] border border-[#2E3D33]'
                      : 'bg-[#EBF1EE] text-[#3C6255] border border-[#DCE5E0]'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                Custom Entry
              </button>
            </div>

            {activeTab === 'presets' ? (
              <div className="space-y-2.5">
                {MEAL_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`w-full text-left p-3.5 rounded-[8px] border transition cursor-pointer flex items-center justify-between gap-3 ${
                      isDark
                        ? 'bg-[#161A1D] border-[#2B323A] hover:border-[#61876E]'
                        : 'bg-[#FBF9F6] border-[#EFECE6] hover:border-[#3C6255]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl shrink-0">{preset.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-sm font-normal">{preset.name}</span>
                          <span
                            className={`text-[9px] uppercase px-1.5 py-0.5 rounded-[4px] border ${
                              isDark
                                ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                                : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                            }`}
                          >
                            {preset.mealType}
                          </span>
                        </div>
                        <p className="text-[11px] font-sans opacity-60 mt-0.5">{preset.metabolicImpact}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-serif text-base font-normal">{preset.calories}</span>
                      <span className="text-[10px] opacity-50 block font-sans">kcal</span>
                      <span className="text-[10px] opacity-70 font-mono">P: {preset.protein}g</span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <form onSubmit={handleCustomSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-sans opacity-70 block">Meal Description</label>
                  <input
                    type="text"
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                    placeholder="e.g. Oatmeal with peanut butter, banana, and chia seeds"
                    className={`w-full p-2.5 rounded-[8px] border text-xs font-sans ${
                      isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-sans opacity-70 block">Meal Timing</label>
                    <select
                      value={mealType}
                      onChange={(e) => setMealType(e.target.value as FoodLogItem['mealType'])}
                      className={`w-full p-2.5 rounded-[8px] border text-xs font-sans ${
                        isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                      }`}
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="dinner">Dinner</option>
                      <option value="snack">Snack</option>
                      <option value="pre-workout">Pre-Workout</option>
                      <option value="post-workout">Post-Workout</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-sans opacity-70 block">Estimated Calories</label>
                    <input
                      type="number"
                      value={calories}
                      onChange={(e) => setCalories(parseInt(e.target.value, 10))}
                      className={`w-full p-2.5 rounded-[8px] border text-xs font-sans ${
                        isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-sans opacity-70 block">Protein (g)</label>
                    <input
                      type="number"
                      value={protein}
                      onChange={(e) => setProtein(parseInt(e.target.value, 10))}
                      className={`w-full p-2.5 rounded-[8px] border text-xs font-sans ${
                        isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-sans opacity-70 block">Carbs (g)</label>
                    <input
                      type="number"
                      value={carbs}
                      onChange={(e) => setCarbs(parseInt(e.target.value, 10))}
                      className={`w-full p-2.5 rounded-[8px] border text-xs font-sans ${
                        isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-sans opacity-70 block">Fats (g)</label>
                    <input
                      type="number"
                      value={fat}
                      onChange={(e) => setFat(parseInt(e.target.value, 10))}
                      className={`w-full p-2.5 rounded-[8px] border text-xs font-sans ${
                        isDark ? 'bg-[#161A1D] border-[#2B323A] text-white' : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129]'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-inherit">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`text-xs px-3.5 py-2 rounded-[8px] border transition cursor-pointer ${
                      isDark ? 'bg-[#161A1D] border-[#2B323A] text-slate-300' : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`text-xs font-sans font-medium px-4 py-2 rounded-[8px] border transition cursor-pointer flex items-center gap-1.5 ${
                      isDark
                        ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                        : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Save Meal</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
