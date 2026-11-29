import React, {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  Check,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import {
  COLORS,
  ChoiceCount,
  ColorItem,
  ProgressStats,
  QuizFocus,
  QuizSettings,
  RoundLength,
  SHAPES,
  ShapeItem,
} from '../data/shapesAndColors';
import {
  playFanfare,
  playGentleNudge,
  playSuccessChime,
  playTapChime,
  speakPrompt,
  stopSpeaking,
} from '../utils/sound';
import {ShapeSvg} from './ShapeSvg';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

interface QuizTile {
  id: string;
  shape: ShapeItem;
  color: ColorItem;
  isTarget: boolean;
}

interface QuizQuestion {
  target: QuizTile;
  tiles: QuizTile[];
  promptText: string;
  speechText: string;
  parentTip: string;
}

interface QuizStageProps {
  settings: QuizSettings;
  onUpdateSettings: (next: Partial<QuizSettings>) => void;
  progress: ProgressStats;
  onRecordAnswer: (shapeId: string, colorId: string, firstTry: boolean) => void;
  onRecordRoundComplete: () => void;
  startSignal: number;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateQuestion(settings: QuizSettings, prevTargetKey?: string): QuizQuestion {
  const shapePool = settings.includeAllShapes
    ? SHAPES
    : SHAPES.filter((s) => s.starterPack);
  const colorPool = settings.includeAllShapes
    ? COLORS
    : COLORS.filter((c) => c.starterPack);

  let targetShape = shapePool[Math.floor(Math.random() * shapePool.length)];
  let targetColor = colorPool[Math.floor(Math.random() * colorPool.length)];

  // Avoid repeating the exact same target back-to-back
  let attempts = 0;
  while (`${targetColor.id}-${targetShape.id}` === prevTargetKey && attempts < 10) {
    targetShape = shapePool[Math.floor(Math.random() * shapePool.length)];
    targetColor = colorPool[Math.floor(Math.random() * colorPool.length)];
    attempts++;
  }

  const targetTile: QuizTile = {
    id: `target-${targetColor.id}-${targetShape.id}`,
    shape: targetShape,
    color: targetColor,
    isTarget: true,
  };

  const tiles: QuizTile[] = [targetTile];

  if (settings.focus === 'color') {
    // Keep shape uniform (circle) so child focuses purely on color recognition
    const fixedShape = targetShape;
    const otherColors = shuffleArray(colorPool.filter((c) => c.id !== targetColor.id));
    for (let i = 0; i < settings.choiceCount - 1; i++) {
      const c = otherColors[i % otherColors.length];
      tiles.push({
        id: `dist-${c.id}-${fixedShape.id}-${i}`,
        shape: fixedShape,
        color: c,
        isTarget: false,
      });
    }
    return {
      target: targetTile,
      tiles: shuffleArray(tiles),
      promptText: `Find ${targetColor.name}`,
      speechText: `Can you find the ${targetColor.name} one?`,
      parentTip: targetColor.parentTip,
    };
  }

  if (settings.focus === 'shape') {
    // Keep color uniform for the round question so child focuses purely on shape recognition
    const fixedColor = targetColor;
    const otherShapes = shuffleArray(shapePool.filter((s) => s.id !== targetShape.id));
    for (let i = 0; i < settings.choiceCount - 1; i++) {
      const s = otherShapes[i % otherShapes.length];
      tiles.push({
        id: `dist-${fixedColor.id}-${s.id}-${i}`,
        shape: s,
        color: fixedColor,
        isTarget: false,
      });
    }
    return {
      target: targetTile,
      tiles: shuffleArray(tiles),
      promptText: `Find the ${targetShape.name}`,
      speechText: `Can you find the ${targetShape.name}?`,
      parentTip: targetShape.parentTip,
    };
  }

  // 'both': Combine shape + color. Include at least one close distractor when choiceCount >= 3.
  const usedPairs = new Set<string>([`${targetColor.id}-${targetShape.id}`]);
  const otherShapes = shuffleArray(shapePool.filter((s) => s.id !== targetShape.id));
  const otherColors = shuffleArray(colorPool.filter((c) => c.id !== targetColor.id));

  for (let i = 0; i < settings.choiceCount - 1; i++) {
    let distShape: ShapeItem;
    let distColor: ColorItem;

    if (i === 0 && settings.choiceCount >= 3) {
      // Same shape, different color (encourages checking BOTH attributes)
      distShape = targetShape;
      distColor = otherColors[0];
    } else if (i === 1 && settings.choiceCount >= 4) {
      // Same color, different shape
      distShape = otherShapes[0];
      distColor = targetColor;
    } else {
      distShape = otherShapes[(i + 1) % otherShapes.length];
      distColor = otherColors[(i + 1) % otherColors.length];
    }

    let safety = 0;
    while (usedPairs.has(`${distColor.id}-${distShape.id}`) && safety < 20) {
      distShape = shapePool[Math.floor(Math.random() * shapePool.length)];
      distColor = colorPool[Math.floor(Math.random() * colorPool.length)];
      safety++;
    }
    usedPairs.add(`${distColor.id}-${distShape.id}`);

    tiles.push({
      id: `dist-${distColor.id}-${distShape.id}-${i}`,
      shape: distShape,
      color: distColor,
      isTarget: false,
    });
  }

  const useShapeTip = Math.random() > 0.5;
  return {
    target: targetTile,
    tiles: shuffleArray(tiles),
    promptText: `Find the ${targetColor.name} ${targetShape.name}`,
    speechText: `Can you find the ${targetColor.name} ${targetShape.name}?`,
    parentTip: useShapeTip ? targetShape.parentTip : targetColor.parentTip,
  };
}

const PRAISE_PHRASES = [
  'Yay! You found it!',
  'Great job!',
  'Awesome!',
  'You did it!',
  'Hooray!',
];

export const QuizStage: React.FC<QuizStageProps> = ({
  settings,
  onUpdateSettings,
  onRecordAnswer,
  onRecordRoundComplete,
  startSignal,
}) => {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<QuizQuestion>(() => generateQuestion(settings));
  const [wrongTileIds, setWrongTileIds] = useState<string[]>([]);
  const [wigglingTileId, setWigglingTileId] = useState<string | null>(null);
  const [lastWrongMessage, setLastWrongMessage] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [roundStars, setRoundStars] = useState(0);
  const [roundItems, setRoundItems] = useState<QuizTile[]>([]);
  const [showInGameSettings, setShowInGameSettings] = useState(false);

  const autoAdvanceTimerRef = useRef<number | null>(null);
  const prevTargetKeyRef = useRef<string | undefined>(undefined);
  const roundStarsRef = useRef(0);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
      stopSpeaking();
    };
  }, []);

  const beginNewRound = (overrideSettings?: QuizSettings) => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    const activeSettings = overrideSettings ?? settings;
    const firstQ = generateQuestion(activeSettings);
    prevTargetKeyRef.current = `${firstQ.target.color.id}-${firstQ.target.shape.id}`;
    setQuestion(firstQ);
    setQuestionIndex(0);
    setWrongTileIds([]);
    setWigglingTileId(null);
    setLastWrongMessage(null);
    setSolved(false);
    roundStarsRef.current = 0;
    setRoundStars(0);
    setRoundItems([]);
    setShowInGameSettings(false);
    setGameState('PLAYING');
    playTapChime(activeSettings.soundEffectsEnabled);
    speakPrompt(firstQ.speechText, activeSettings.voiceEnabled);
  };

  // Triggered when user clicks the top bar primary CTA ("New Quiz")
  useEffect(() => {
    if (startSignal > 0) {
      beginNewRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startSignal]);

  const handleNextQuestion = () => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    const nextIndex = questionIndex + 1;
    if (settings.roundLength !== 'endless' && nextIndex >= settings.roundLength) {
      setGameState('ROUND_SUMMARY');
      onRecordRoundComplete();
      playFanfare(settings.soundEffectsEnabled);
      const totalStars = roundStarsRef.current;
      speakPrompt(
        `Hooray! You finished the round and earned ${totalStars} ${totalStars === 1 ? 'star' : 'stars'}!`,
        settings.voiceEnabled,
      );
      return;
    }

    const nextQ = generateQuestion(settings, prevTargetKeyRef.current);
    prevTargetKeyRef.current = `${nextQ.target.color.id}-${nextQ.target.shape.id}`;
    setQuestion(nextQ);
    setQuestionIndex(nextIndex);
    setWrongTileIds([]);
    setWigglingTileId(null);
    setLastWrongMessage(null);
    setSolved(false);
    playTapChime(settings.soundEffectsEnabled);
    speakPrompt(nextQ.speechText, settings.voiceEnabled);
  };

  const handleTileTap = (tile: QuizTile) => {
    if (solved) return;

    if (tile.isTarget) {
      const firstTry = wrongTileIds.length === 0;
      setSolved(true);
      setLastWrongMessage(null);
      if (firstTry) {
        roundStarsRef.current += 1;
        setRoundStars(roundStarsRef.current);
      }
      setRoundItems((prev) => [...prev, tile]);
      onRecordAnswer(tile.shape.id, tile.color.id, firstTry);

      playSuccessChime(settings.soundEffectsEnabled);
      const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
      const answerLabel =
        settings.focus === 'color'
          ? tile.color.name
          : settings.focus === 'shape'
            ? tile.shape.name
            : `${tile.color.name} ${tile.shape.name}`;
      speakPrompt(`${praise} ${answerLabel}!`, settings.voiceEnabled);

      if (settings.autoAdvance) {
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          handleNextQuestion();
        }, 1850);
      }
    } else {
      playGentleNudge(settings.soundEffectsEnabled);
      if (!wrongTileIds.includes(tile.id)) {
        setWrongTileIds((prev) => [...prev, tile.id]);
      }
      setWigglingTileId(tile.id);
      window.setTimeout(() => {
        setWigglingTileId((curr) => (curr === tile.id ? null : curr));
      }, 420);

      const tappedLabel =
        settings.focus === 'color'
          ? tile.color.name
          : settings.focus === 'shape'
            ? tile.shape.name
            : `${tile.color.name} ${tile.shape.name}`;
      const targetLabel =
        settings.focus === 'color'
          ? question.target.color.name
          : settings.focus === 'shape'
            ? question.target.shape.name
            : `${question.target.color.name} ${question.target.shape.name}`;

      setLastWrongMessage(`That one is ${tappedLabel}. Let's look for ${targetLabel}!`);
      speakPrompt(`That's ${tappedLabel}. Let's find ${targetLabel}!`, settings.voiceEnabled);
    }
  };

  // ==================== TITLE MENU VIEW ====================
  if (gameState === 'TITLE_MENU') {
    const previewShape = SHAPES[3]; // Star
    const previewColor = COLORS[1]; // Blue
    const previewShape2 = SHAPES[0]; // Circle
    const previewColor2 = COLORS[2]; // Yellow
    const previewShape3 = SHAPES[2]; // Triangle
    const previewColor3 = COLORS[0]; // Red

    return (
      <section className="mx-auto max-w-6xl px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Primary Hero Stage */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-8 md:p-10 flex flex-col justify-between shadow-sm">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Co-play quiz for ages 2 to 4 · Parent &amp; child friendly
              </p>
              <h1 className="mt-3 font-display text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
                Play Shapes &amp; Colors Together
              </h1>
              <p className="mt-4 text-base md:text-lg text-slate-600 leading-relaxed max-w-xl">
                Big, calm touch tiles with gentle spoken prompts and encouraging chimes. Sit side
                by side, tap together, and explore shapes and colors at your child&apos;s pace.
              </p>
            </div>

            {/* Tactile Shape Trio Preview */}
            <div className="my-8 py-6 px-4 bg-[#F7F7F4] rounded-2xl border border-slate-200/80 flex items-center justify-around gap-4">
              <div className="flex flex-col items-center gap-2">
                <ShapeSvg
                  shape={previewShape3.id}
                  color={previewColor3}
                  size={88}
                  friendlyFace={settings.friendlyFaces}
                />
                <span className="text-sm font-semibold text-slate-700">Red Triangle</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <ShapeSvg
                  shape={previewShape.id}
                  color={previewColor}
                  size={104}
                  friendlyFace={settings.friendlyFaces}
                />
                <span className="text-sm font-semibold text-slate-700">Blue Star</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <ShapeSvg
                  shape={previewShape2.id}
                  color={previewColor2}
                  size={88}
                  friendlyFace={settings.friendlyFaces}
                />
                <span className="text-sm font-semibold text-slate-700">Yellow Circle</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => beginNewRound()}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-slate-900 text-white font-display text-xl font-bold hover:bg-slate-800 active:translate-y-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 whitespace-nowrap shrink-0"
              >
                <span>Start Playing</span>
                <ArrowRight className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  speakPrompt(
                    'Hello! Let us play shapes and colors together!',
                    true,
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-5 h-5 text-slate-600" />
                <span>Test Voice</span>
              </button>
            </div>
          </div>

          {/* Parent Setup Panel */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-8 flex flex-col justify-between shadow-sm">
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Parent Setup
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Adjust difficulty and audio before you start.
                </p>
              </div>

              {/* Focus Mode */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  What to Practice
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F7F7F4] rounded-xl border border-slate-200/80">
                  {(
                    [
                      {id: 'both', label: 'Both'},
                      {id: 'color', label: 'Colors'},
                      {id: 'shape', label: 'Shapes'},
                    ] as {id: QuizFocus; label: string}[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({focus: opt.id})}
                      className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        settings.focus === opt.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Choices per Question */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Choices on Screen
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F7F7F4] rounded-xl border border-slate-200/80">
                  {([2, 3, 4] as ChoiceCount[]).map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onUpdateSettings({choiceCount: count})}
                      className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                        settings.choiceCount === count
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {count} Tiles
                    </button>
                  ))}
                </div>
              </div>

              {/* Round Length */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Round Length
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F7F7F4] rounded-xl border border-slate-200/80">
                  {(
                    [
                      {id: 5, label: '5 Turns'},
                      {id: 8, label: '8 Turns'},
                      {id: 'endless', label: 'Endless'},
                    ] as {id: RoundLength; label: string}[]
                  ).map((opt) => (
                    <button
                      key={String(opt.id)}
                      type="button"
                      onClick={() => onUpdateSettings({roundLength: opt.id})}
                      className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                        settings.roundLength === opt.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shape Set */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Shape &amp; Color Set
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F7F7F4] rounded-xl border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({includeAllShapes: false})}
                    className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      !settings.includeAllShapes
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Starter 5
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({includeAllShapes: true})}
                    className={`py-2.5 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      settings.includeAllShapes
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All 8 Shapes
                  </button>
                </div>
              </div>

              {/* Clean Toggles */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-slate-700">
                    Friendly faces on shapes
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.friendlyFaces}
                    onChange={(e) => onUpdateSettings({friendlyFaces: e.target.checked})}
                    className="h-5 w-5 rounded border-slate-300 text-slate-900 focus:ring-sky-300 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-slate-700">
                    Read prompts aloud automatically
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.voiceEnabled}
                    onChange={(e) => onUpdateSettings({voiceEnabled: e.target.checked})}
                    className="h-5 w-5 rounded border-slate-300 text-slate-900 focus:ring-sky-300 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-slate-700">
                    Gentle chimes &amp; sound effects
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.soundEffectsEnabled}
                    onChange={(e) =>
                      onUpdateSettings({soundEffectsEnabled: e.target.checked})
                    }
                    className="h-5 w-5 rounded border-slate-300 text-slate-900 focus:ring-sky-300 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm font-medium text-slate-700">
                    Auto-advance after correct tap
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.autoAdvance}
                    onChange={(e) => onUpdateSettings({autoAdvance: e.target.checked})}
                    className="h-5 w-5 rounded border-slate-300 text-slate-900 focus:ring-sky-300 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ==================== ROUND SUMMARY VIEW ====================
  if (gameState === 'ROUND_SUMMARY') {
    const totalInRound = roundItems.length;
    return (
      <section className="mx-auto max-w-4xl px-6 py-10 md:py-14">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 md:p-12 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-amber-500" />
          </div>

          <h1 className="mt-5 font-display text-3xl md:text-4xl font-bold text-slate-900">
            Hooray! You Did It!
          </h1>
          <p className="mt-2 text-lg text-slate-600 tabular-nums">
            You finished {totalInRound} {totalInRound === 1 ? 'question' : 'questions'} and
            earned {roundStars} first-try {roundStars === 1 ? 'star' : 'stars'}.
          </p>

          {/* Star Showcase */}
          <div className="mt-6 flex items-center justify-center gap-2 flex-wrap">
            {Array.from({length: Math.max(totalInRound, 1)}).map((_, idx) => {
              const earned = idx < roundStars;
              return (
                <Star
                  key={idx}
                  className={`w-9 h-9 ${
                    earned
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200 fill-slate-100'
                  }`}
                />
              );
            })}
          </div>

          {/* Shapes & Colors Practiced */}
          {roundItems.length > 0 && (
            <div className="mt-8 pt-8 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-500 mb-4">
                Shapes &amp; colors spotted together
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {roundItems.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl bg-[#F7F7F4] border border-slate-200/80"
                  >
                    <ShapeSvg
                      shape={item.shape.id}
                      color={item.color}
                      size={56}
                      friendlyFace={settings.friendlyFaces}
                    />
                    <span className="text-xs font-semibold text-slate-700">
                      {item.color.name} {item.shape.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => beginNewRound()}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-slate-900 text-white font-display text-lg font-bold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-5 h-5" />
              <span>Change Setup</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ==================== ACTIVE PLAYING VIEW ====================
  const gridColsClass =
    question.tiles.length === 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto'
      : question.tiles.length === 3
        ? 'grid-cols-1 sm:grid-cols-3 max-w-5xl mx-auto'
        : 'grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto';

  return (
    <section className="mx-auto max-w-6xl px-6 py-6 md:py-8">
      {/* Unobtrusive Top Quiz HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-slate-700 tabular-nums">
            {settings.roundLength === 'endless'
              ? `Question ${questionIndex + 1} · Endless Play`
              : `Question ${questionIndex + 1} of ${settings.roundLength}`}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <div className="flex items-center gap-1" aria-label={`Stars earned: ${roundStars}`}>
            {settings.roundLength !== 'endless' ? (
              Array.from({length: settings.roundLength}).map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 transition-transform ${
                    i < questionIndex
                      ? 'text-amber-400 fill-amber-400'
                      : i === questionIndex
                        ? 'text-amber-400'
                        : 'text-slate-300'
                  }`}
                />
              ))
            ) : (
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {roundStars} stars
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInGameSettings((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Quick Options</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (roundItems.length > 0 && settings.roundLength === 'endless') {
                setGameState('ROUND_SUMMARY');
                onRecordRoundComplete();
              } else {
                stopSpeaking();
                setGameState('TITLE_MENU');
              }
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            {settings.roundLength === 'endless' && roundItems.length > 0
              ? 'Finish Round'
              : 'Back to Setup'}
          </button>
        </div>
      </div>

      {/* Collapsible Quick Options Drawer */}
      {showInGameSettings && (
        <div className="mt-4 p-4 bg-white rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.voiceEnabled}
                onChange={(e) => onUpdateSettings({voiceEnabled: e.target.checked})}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="font-medium text-slate-700">Voice Read-Aloud</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.soundEffectsEnabled}
                onChange={(e) =>
                  onUpdateSettings({soundEffectsEnabled: e.target.checked})
                }
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="font-medium text-slate-700">Chimes</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.friendlyFaces}
                onChange={(e) => onUpdateSettings({friendlyFaces: e.target.checked})}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="font-medium text-slate-700">Friendly Faces</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoAdvance}
                onChange={(e) => onUpdateSettings({autoAdvance: e.target.checked})}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className="font-medium text-slate-700">Auto-Next</span>
            </label>
          </div>
          <button
            type="button"
            onClick={() => setShowInGameSettings(false)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Big Prompt Banner */}
      <div className="mt-7 mb-8 text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-4">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 [text-wrap:balance]">
            {question.promptText}
          </h1>
          <button
            type="button"
            onClick={() => speakPrompt(question.speechText, true)}
            aria-label="Hear prompt again"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-95 transition-all cursor-pointer shadow-sm whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-5 h-5 text-sky-600" />
            <span>Hear Again</span>
          </button>
        </div>

        {/* Gentle Scaffolding Message */}
        <div className="mt-3 min-h-[28px] flex items-center justify-center">
          {solved ? (
            <p className="inline-flex items-center gap-2 text-lg font-bold text-emerald-700">
              <Check className="w-5 h-5 stroke-[3]" />
              <span>
                Yes! That&apos;s the{' '}
                {settings.focus === 'color'
                  ? question.target.color.name
                  : settings.focus === 'shape'
                    ? question.target.shape.name
                    : `${question.target.color.name} ${question.target.shape.name}`}
                !
              </span>
            </p>
          ) : lastWrongMessage ? (
            <p className="text-base font-semibold text-slate-700">{lastWrongMessage}</p>
          ) : (
            <p className="text-sm text-slate-500">Tap the matching tile below</p>
          )}
        </div>
      </div>

      {/* Giant Toddler-Friendly Choice Tiles */}
      <div className={`grid gap-6 ${gridColsClass}`}>
        {question.tiles.map((tile) => {
          const isWrong = wrongTileIds.includes(tile.id);
          const isWiggling = wigglingTileId === tile.id;
          const isWinner = solved && tile.isTarget;
          const isDimmedAfterWin = solved && !tile.isTarget;

          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => handleTileTap(tile)}
              disabled={solved}
              aria-label={`${tile.color.name} ${tile.shape.name}`}
              className={`group relative flex flex-col items-center justify-center rounded-3xl border-2 bg-white p-8 min-h-[230px] sm:min-h-[260px] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                isWiggling ? 'animate-wiggle' : ''
              } ${isWinner ? 'animate-pop border-emerald-500 ring-4 ring-emerald-100 shadow-md' : ''} ${
                isWrong && !solved
                  ? 'border-slate-200 opacity-50 scale-[0.98]'
                  : !solved
                    ? 'border-slate-200 border-b-4 hover:-translate-y-0.5 hover:border-slate-300 active:translate-y-0.5 active:border-b-2 shadow-sm'
                    : ''
              } ${isDimmedAfterWin ? 'border-slate-200 opacity-35' : ''}`}
            >
              {isWinner && (
                <span className="absolute top-4 right-4 inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-600 text-white">
                  <Check className="w-5 h-5 stroke-[3]" />
                </span>
              )}

              <ShapeSvg
                shape={tile.shape.id}
                color={tile.color}
                size={148}
                friendlyFace={settings.friendlyFaces}
                className="transition-transform duration-150 group-hover:scale-105"
              />

              {/* Reveal label after tapping so child learns both wrong & right names */}
              {(isWrong || isWinner) && (
                <span
                  className={`mt-4 font-display text-lg font-bold ${
                    isWinner ? 'text-emerald-700' : 'text-slate-600'
                  }`}
                >
                  {settings.focus === 'color'
                    ? tile.color.name
                    : settings.focus === 'shape'
                      ? tile.shape.name
                      : `${tile.color.name} ${tile.shape.name}`}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Celebration Action + Parent Co-Play Tip */}
      <div className="mt-8 flex flex-col items-center gap-5">
        {solved && (
          <button
            type="button"
            onClick={handleNextQuestion}
            className="inline-flex items-center gap-2.5 px-9 py-4 rounded-2xl bg-emerald-600 text-white font-display text-xl font-bold hover:bg-emerald-700 active:translate-y-0.5 transition-all cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 whitespace-nowrap shrink-0"
          >
            <span>
              {settings.roundLength !== 'endless' &&
              questionIndex + 1 >= settings.roundLength
                ? 'See Your Stars'
                : 'Next Question'}
            </span>
            <ArrowRight className="w-6 h-6" />
          </button>
        )}

        <div className="max-w-2xl w-full rounded-2xl bg-white border border-slate-200 px-6 py-4 text-center">
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">Together idea: </span>
            {question.parentTip}
          </p>
        </div>
      </div>
    </section>
  );
};
