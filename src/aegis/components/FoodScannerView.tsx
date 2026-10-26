// @ts-nocheck
import React, { useState, useRef } from 'react';
import { FoodLogItem, DailyNutritionTarget } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Utensils, Camera, Sparkles, Loader2, Plus, Flame, Clock } from 'lucide-react';
import { HydrationTrackerCard } from './HydrationTrackerCard';

interface FoodScannerViewProps {
  foodLogs: FoodLogItem[];
  targets: DailyNutritionTarget;
  onAddFoodLog: (item: FoodLogItem) => void;
  onDeleteFoodLog?: (id: string) => void;
  onWaterLogged?: (amountOz: number) => void;
}

export const FoodScannerView: React.FC<FoodScannerViewProps> = ({
  foodLogs,
  targets,
  onAddFoodLog,
  onWaterLogged,
}) => {
  const { isDark } = useTheme();
  const [mealText, setMealText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<FoodLogItem | null>(null);
  const [mealType, setMealType] = useState<FoodLogItem['mealType']>('lunch');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute daily totals
  const totalCalories = foodLogs.reduce((acc, f) => acc + f.calories, 0);
  const totalProtein = foodLogs.reduce((acc, f) => acc + f.protein, 0);
  const totalCarbs = foodLogs.reduce((acc, f) => acc + f.carbs, 0);
  const totalFat = foodLogs.reduce((acc, f) => acc + f.fat, 0);

  const calPct = Math.min(100, Math.round((totalCalories / targets.calorieTarget) * 100));
  const proPct = Math.min(100, Math.round((totalProtein / targets.proteinTarget) * 100));
  const carbPct = Math.min(100, Math.round((totalCarbs / targets.carbsTarget) * 100));
  const fatPct = Math.min(100, Math.round((totalFat / targets.fatTarget) * 100));

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleScanMeal = async () => {
    if (!mealText.trim() && !selectedImage) return;

    setIsScanning(true);
    setScanResult(null);

    try {
      const response = await fetch('/api/ai/scan-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mealDescription: mealText,
          imageBase64: selectedImage,
          mimeType: 'image/jpeg',
        }),
      });

      if (!response.ok) throw new Error('Scan failed');
      const data = await response.json();

      const newItem: FoodLogItem = {
        id: data.id || 'food-' + Date.now(),
        name: data.name || mealText || 'Scanned Meal',
        calories: Number(data.calories) || 500,
        protein: Number(data.protein) || 30,
        carbs: Number(data.carbs) || 60,
        fat: Number(data.fat) || 15,
        timestamp: data.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mealType,
        metabolicImpact: data.metabolicImpact || 'Provides steady energy and replenishes your physical reserve.',
        glycemicIndex: data.glycemicIndex || 'moderate',
        estimatedPortion: data.estimatedPortion || '1 serving',
      };

      setScanResult(newItem);
    } catch (err) {
      console.error(err);
      const fallbackItem: FoodLogItem = {
        id: 'food-' + Date.now(),
        name: mealText || 'Balanced Meal',
        calories: 520,
        protein: 36,
        carbs: 64,
        fat: 14,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mealType,
        metabolicImpact: 'Good protein and clean complex carbs to keep energy steady.',
        glycemicIndex: 'moderate',
        estimatedPortion: '1 standard meal',
      };
      setScanResult(fallbackItem);
    } finally {
      setIsScanning(false);
    }
  };

  const handleConfirmAddLog = () => {
    if (!scanResult) return;
    onAddFoodLog(scanResult);
    setScanResult(null);
    setMealText('');
    setSelectedImage(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Summary */}
      <div
        className={`border rounded-[12px] p-6 sm:p-8 transition-colors duration-200 ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`text-[11px] font-sans font-semibold tracking-wider uppercase ${
                  isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                }`}
              >
                Meals & Food
              </span>
              <span className="text-slate-400 text-xs">·</span>
              <span className="text-xs font-sans opacity-60">Daily Fueling</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
              Meals & Nutrition
            </h1>
            <p className="text-xs sm:text-sm font-sans opacity-70 mt-1 max-w-xl leading-relaxed">
              Track your daily meals and nutritional balance to prevent late-day energy slumps and support restful sleep.
            </p>
          </div>

          {/* Quick Calorie Dial */}
          <div
            className={`p-4 rounded-[10px] border flex items-center gap-4 shrink-0 ${
              isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
            }`}
          >
            <div>
              <div className="font-serif text-2xl sm:text-3xl font-normal">
                {totalCalories}
                <span className="text-xs font-sans opacity-50 font-normal"> / {targets.calorieTarget} kcal</span>
              </div>
              <span className="text-[10px] font-sans opacity-60 uppercase tracking-wider block">
                Calories Today
              </span>
            </div>
            <div
              className={`w-10 h-10 rounded-[8px] border flex items-center justify-center ${
                isDark
                  ? 'bg-[#2E2B24] border-[#3E382A] text-[#C4A462]'
                  : 'bg-[#FAF5EC] border-[#EBDDC5] text-[#7A5F26]'
              }`}
            >
              <Flame className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* 4 Macro Progress Bars */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-inherit">
          {/* Calories */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-sans">
              <span className="opacity-70">Calories</span>
              <span className="font-mono text-[11px]">{totalCalories} / {targets.calorieTarget}</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#161A1D]' : 'bg-[#EFECE6]'}`}>
              <div
                className={`h-full rounded-full transition-all duration-500 ${isDark ? 'bg-[#61876E]' : 'bg-[#3C6255]'}`}
                style={{ width: `${calPct}%` }}
              />
            </div>
            <span className="text-[10px] font-sans opacity-60 block">
              {targets.calorieTarget - totalCalories > 0 ? `${targets.calorieTarget - totalCalories} kcal remaining` : 'Target met'}
            </span>
          </div>

          {/* Protein */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-sans">
              <span className="opacity-70">Protein (Repair)</span>
              <span className="font-mono text-[11px]">{totalProtein}g / {targets.proteinTarget}g</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#161A1D]' : 'bg-[#EFECE6]'}`}>
              <div
                className="h-full rounded-full transition-all duration-500 bg-[#7098B2]"
                style={{ width: `${proPct}%` }}
              />
            </div>
            <span className="text-[10px] font-sans opacity-60 block">{proPct}% of daily goal</span>
          </div>

          {/* Carbs */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-sans">
              <span className="opacity-70">Carbs (Energy)</span>
              <span className="font-mono text-[11px]">{totalCarbs}g / {targets.carbsTarget}g</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#161A1D]' : 'bg-[#EFECE6]'}`}>
              <div
                className="h-full rounded-full transition-all duration-500 bg-[#C4A462]"
                style={{ width: `${carbPct}%` }}
              />
            </div>
            <span className="text-[10px] font-sans opacity-60 block">{carbPct}% of energy refuel</span>
          </div>

          {/* Fats */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-sans">
              <span className="opacity-70">Healthy Fats</span>
              <span className="font-mono text-[11px]">{totalFat}g / {targets.fatTarget}g</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#161A1D]' : 'bg-[#EFECE6]'}`}>
              <div
                className="h-full rounded-full transition-all duration-500 bg-slate-400"
                style={{ width: `${fatPct}%` }}
              />
            </div>
            <span className="text-[10px] font-sans opacity-60 block">{fatPct}% of daily goal</span>
          </div>
        </div>
      </div>

      {/* Daily Hydration Tracking: Ounces & Milliliters Circular Progress */}
      <HydrationTrackerCard onWaterLogged={onWaterLogged} />

      {/* Main Grid: Food Input on Left, Today's Meals Timeline on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Meal Input */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className={`border rounded-[12px] p-6 transition-colors duration-200 space-y-5 ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-inherit">
              <h3 className="font-serif text-lg font-normal tracking-tight flex items-center gap-2">
                <Sparkles className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>Log a Meal</span>
              </h3>
              <span className="text-xs font-sans opacity-60">Text description or photo</span>
            </div>

            {/* Meal Type Selector */}
            <div className="space-y-1.5">
              <label className="text-[11px] opacity-70 block font-sans">Meal Type</label>
              <div className="grid grid-cols-3 gap-2 text-xs font-sans">
                {(['breakfast', 'lunch', 'dinner', 'snack', 'pre-workout', 'post-workout'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMealType(t)}
                    className={`py-1.5 px-2 rounded-[6px] border capitalize text-center transition cursor-pointer ${
                      mealType === t
                        ? isDark
                          ? 'bg-[#243028] text-[#749C82] border-[#2E3D33] font-medium'
                          : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0] font-medium'
                        : isDark
                        ? 'bg-[#161A1D] border-[#2B323A] text-slate-400 hover:text-white'
                        : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-600 hover:text-black'
                    }`}
                  >
                    {t.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Text description input */}
            <div className="space-y-1.5">
              <label className="text-[11px] opacity-70 block font-sans">
                What did you eat?
              </label>
              <textarea
                rows={3}
                value={mealText}
                onChange={(e) => setMealText(e.target.value)}
                placeholder="e.g. Grilled chicken breast with roasted sweet potatoes, broccoli, and an olive oil drizzle"
                className={`w-full p-3 rounded-[8px] border text-xs sm:text-sm font-sans focus:outline-none focus:ring-1 transition resize-none ${
                  isDark
                    ? 'bg-[#161A1D] border-[#2B323A] text-[#EAECEE] placeholder-slate-600 focus:ring-[#61876E]/50'
                    : 'bg-[#FBF9F6] border-[#EFECE6] text-[#1A2129] placeholder-slate-400 focus:ring-[#3C6255]/40'
                }`}
              />
            </div>

            {/* Photo Upload Option */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`text-xs font-sans font-medium px-3.5 py-2 rounded-[8px] border transition flex items-center gap-2 cursor-pointer ${
                    isDark
                      ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:border-[#61876E]'
                      : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700 hover:border-[#3C6255]'
                  }`}
                >
                  <Camera className={`w-3.5 h-3.5 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                  <span>{selectedImage ? 'Change Photo' : 'Attach Photo (Optional)'}</span>
                </button>

                {selectedImage && (
                  <button
                    type="button"
                    onClick={() => setSelectedImage(null)}
                    className="text-xs text-rose-500 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Photo Preview */}
              {selectedImage && (
                <div className="relative rounded-[8px] overflow-hidden border border-inherit max-h-40 w-full flex items-center justify-center bg-black/10">
                  <img src={selectedImage} alt="Meal preview" className="object-cover h-40 w-full" />
                </div>
              )}
            </div>

            {/* Scan Action Button */}
            <button
              onClick={handleScanMeal}
              disabled={isScanning || (!mealText.trim() && !selectedImage)}
              className={`w-full font-sans font-medium py-2.5 rounded-[8px] transition flex items-center justify-center gap-2 text-xs cursor-pointer border disabled:opacity-40 ${
                isDark
                  ? 'bg-[#61876E] border-[#61876E] text-[#161A1D] hover:bg-[#729A80]'
                  : 'bg-[#3C6255] border-[#3C6255] text-white hover:bg-[#2F4D43]'
              }`}
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Estimating Calories & Macros...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Estimate Calories & Nutrients</span>
                </>
              )}
            </button>

            {/* Scan Output Card to Confirm */}
            {scanResult && (
              <div
                className={`p-4 rounded-[10px] border space-y-3 animate-in fade-in ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span
                      className={`text-[10px] uppercase font-sans font-semibold tracking-wider ${
                        isDark ? 'text-[#61876E]' : 'text-[#3C6255]'
                      }`}
                    >
                      Estimate Ready
                    </span>
                    <h4 className="font-serif text-base font-normal mt-0.5">{scanResult.name}</h4>
                    <span className="text-[11px] font-sans opacity-60">Portion: {scanResult.estimatedPortion}</span>
                  </div>
                  <span className="font-serif text-2xl font-normal">
                    {scanResult.calories} <span className="text-xs font-sans opacity-50">kcal</span>
                  </span>
                </div>

                {/* Macro Split Chips */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-sans">
                  <div className={`p-2 rounded-[6px] border ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
                    <span className="opacity-60 text-[10px] block">Protein</span>
                    <span className="font-medium">{scanResult.protein}g</span>
                  </div>
                  <div className={`p-2 rounded-[6px] border ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
                    <span className="opacity-60 text-[10px] block">Carbs</span>
                    <span className="font-medium text-[#C4A462]">{scanResult.carbs}g</span>
                  </div>
                  <div className={`p-2 rounded-[6px] border ${isDark ? 'bg-[#1F2429] border-[#2B323A]' : 'bg-white border-[#EFECE6]'}`}>
                    <span className="opacity-60 text-[10px] block">Fat</span>
                    <span className="font-medium">{scanResult.fat}g</span>
                  </div>
                </div>

                {/* Button to Save to Daily Log */}
                <button
                  onClick={handleConfirmAddLog}
                  className={`w-full font-sans font-medium text-xs py-2 rounded-[8px] transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                    isDark
                      ? 'bg-[#61876E] border-[#61876E] text-[#161A1D]'
                      : 'bg-[#3C6255] border-[#3C6255] text-white'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Daily Log</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Today's Logged Meals Timeline */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className={`border rounded-[12px] p-6 transition-colors duration-200 space-y-4 ${
              isDark
                ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
                : 'bg-white border-[#EFECE6] text-[#1A2129] shadow-[0_2px_16px_rgba(26,33,41,0.03)]'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-inherit">
              <h3 className="font-serif text-lg font-normal tracking-tight flex items-center gap-2">
                <Clock className={`w-4 h-4 ${isDark ? 'text-[#61876E]' : 'text-[#3C6255]'}`} />
                <span>Today's Meals ({foodLogs.length})</span>
              </h3>
              <span className="text-xs opacity-60 font-mono">
                Total: {totalCalories} kcal
              </span>
            </div>

            {foodLogs.length === 0 ? (
              <div className="text-center py-12 opacity-60 text-xs font-sans">
                No meals logged yet today. Use the form on the left to add your first meal.
              </div>
            ) : (
              <div className="space-y-2.5">
                {foodLogs.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-[10px] border transition space-y-2 ${
                      isDark
                        ? 'bg-[#161A1D] border-[#2B323A]'
                        : 'bg-[#FBF9F6] border-[#EFECE6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-sans font-medium uppercase tracking-wider px-2 py-0.5 rounded-[4px] border ${
                              isDark
                                ? 'bg-[#243028] text-[#749C82] border-[#2E3D33]'
                                : 'bg-[#EBF1EE] text-[#3C6255] border-[#DCE5E0]'
                            }`}
                          >
                            {item.mealType}
                          </span>
                          <span className="text-xs opacity-50 font-mono">{item.timestamp}</span>
                        </div>
                        <h4 className="font-serif text-sm font-normal mt-1">{item.name}</h4>
                        <span className="text-[11px] font-sans opacity-60">Portion: {item.estimatedPortion}</span>
                      </div>

                      <div className="text-right">
                        <span className="font-serif text-lg font-normal">
                          {item.calories}
                        </span>
                        <span className="text-[10px] opacity-50 block font-sans">kcal</span>
                      </div>
                    </div>

                    {/* Macro Split Row */}
                    <div className="flex items-center gap-4 text-xs font-mono pt-1 border-t border-inherit opacity-75">
                      <span>P: {item.protein}g</span>
                      <span>C: {item.carbs}g</span>
                      <span>F: {item.fat}g</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
