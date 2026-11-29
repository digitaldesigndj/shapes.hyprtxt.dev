import {useEffect, useState} from 'react';
import {ExploreBoard} from './components/ExploreBoard';
import {QuizStage} from './components/QuizStage';
import {TogetherGuide} from './components/TogetherGuide';
import {
  DEFAULT_SETTINGS,
  INITIAL_PROGRESS,
  ProgressStats,
  QuizSettings,
} from './data/shapesAndColors';
import {stopSpeaking} from './utils/sound';

type AppTab = 'quiz' | 'explore' | 'guide';

const SETTINGS_STORAGE_KEY = 'little-shapes-settings-v1';
const PROGRESS_STORAGE_KEY = 'little-shapes-progress-v1';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return {...fallback, ...JSON.parse(raw)};
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('quiz');
  const [settings, setSettings] = useState<QuizSettings>(() =>
    loadFromStorage(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS),
  );
  const [progress, setProgress] = useState<ProgressStats>(() =>
    loadFromStorage(PROGRESS_STORAGE_KEY, INITIAL_PROGRESS),
  );
  const [startSignal, setStartSignal] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleUpdateSettings = (next: Partial<QuizSettings>) => {
    setSettings((prev) => ({...prev, ...next}));
  };

  const handleRecordAnswer = (shapeId: string, colorId: string, firstTry: boolean) => {
    setProgress((prev) => ({
      ...prev,
      totalPlayed: prev.totalPlayed + 1,
      firstTryWins: prev.firstTryWins + (firstTry ? 1 : 0),
      practicedShapes: {
        ...prev.practicedShapes,
        [shapeId]: (prev.practicedShapes[shapeId] ?? 0) + 1,
      },
      practicedColors: {
        ...prev.practicedColors,
        [colorId]: (prev.practicedColors[colorId] ?? 0) + 1,
      },
    }));
  };

  const handleRecordRoundComplete = () => {
    setProgress((prev) => ({
      ...prev,
      roundsCompleted: prev.roundsCompleted + 1,
    }));
  };

  const handleResetProgress = () => {
    setProgress(INITIAL_PROGRESS);
  };

  const handleSwitchTab = (tab: AppTab) => {
    stopSpeaking();
    setActiveTab(tab);
  };

  const handleStartNewQuiz = () => {
    stopSpeaking();
    setActiveTab('quiz');
    setStartSignal((s) => s + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F4] text-[#1E293B]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchTab('quiz')}
            className="font-display text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Little Shapes
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-6 overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => handleSwitchTab('quiz')}
              className={`py-1 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'quiz'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Play Quiz
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab('explore')}
              className={`py-1 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'explore'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Explore Board
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTab('guide')}
              className={`py-1 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'guide'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Together Guide
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0 hidden sm:block">
            <button
              type="button"
              onClick={handleStartNewQuiz}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Quiz
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'quiz' && (
          <QuizStage
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            progress={progress}
            onRecordAnswer={handleRecordAnswer}
            onRecordRoundComplete={handleRecordRoundComplete}
            startSignal={startSignal}
          />
        )}
        {activeTab === 'explore' && <ExploreBoard settings={settings} />}
        {activeTab === 'guide' && (
          <TogetherGuide
            progress={progress}
            onResetProgress={handleResetProgress}
            onStartQuiz={() => handleSwitchTab('quiz')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/60">
        <div className="mx-auto max-w-6xl px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Little Shapes · Built for parent &amp; toddler co-play</span>
          <span className="tabular-nums">
            {progress.totalPlayed} questions played · {progress.firstTryWins} first-try stars
          </span>
        </div>
      </footer>
    </div>
  );
}
