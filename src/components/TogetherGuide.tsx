import React from 'react';
import {RotateCcw, Star} from 'lucide-react';
import {COLORS, ProgressStats, SHAPES} from '../data/shapesAndColors';
import {ShapeSvg} from './ShapeSvg';

interface TogetherGuideProps {
  progress: ProgressStats;
  onResetProgress: () => void;
  onStartQuiz: () => void;
}

const CO_PLAY_IDEAS = [
  {
    number: '01.',
    title: 'Living Room Scavenger Hunt',
    body: 'After finishing a quiz question, pause for ten seconds and race slowly together to touch something in the room that shares the same color or shape.',
  },
  {
    number: '02.',
    title: 'Finger Tracing & Counting',
    body: 'For a three-year-old, shapes click faster through touch. Have your child trace the screen shape with one finger while you count the corners out loud together.',
  },
  {
    number: '03.',
    title: 'Two-Tile Warm-Up',
    body: 'If your child is brand new to a shape like Diamond or Oval, switch Parent Setup to 2 Tiles and Colors or Shapes Only so every round feels joyful and achievable.',
  },
];

export const TogetherGuide: React.FC<TogetherGuideProps> = ({
  progress,
  onResetProgress,
  onStartQuiz,
}) => {
  const accuracy =
    progress.totalPlayed > 0
      ? Math.round((progress.firstTryWins / progress.totalPlayed) * 100)
      : 0;

  return (
    <section className="mx-auto max-w-6xl px-6 py-8 md:py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900">
            Playing Together Guide
          </h1>
          <p className="mt-1.5 text-base text-slate-600 max-w-2xl">
            Simple, screen-to-room ideas for turning short quiz rounds into playful moments with
            your three-year-old.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartQuiz}
          className="px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Back to Quiz
        </button>
      </div>

      {/* Co-Play Tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CO_PLAY_IDEAS.map((tip) => (
          <article
            key={tip.number}
            className="bg-white rounded-3xl border border-slate-200 p-7 shadow-sm"
          >
            <p className="font-display text-sm font-bold text-slate-400">{tip.number}</p>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
              {tip.title}
            </h2>
            <p className="mt-3 text-sm md:text-base text-slate-600 leading-relaxed">
              {tip.body}
            </p>
          </article>
        ))}
      </div>

      {/* Play Progress Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-7 md:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Our Play Progress
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Saved locally on this device so you can see which shapes and colors you have
              spotted together.
            </p>
          </div>
          {progress.totalPlayed > 0 && (
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Progress</span>
            </button>
          )}
        </div>

        {/* Summary Numbers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-b border-slate-100">
          <div>
            <p className="text-sm text-slate-500">Questions Played</p>
            <p className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
              {progress.totalPlayed}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">First-Try Stars</p>
            <p className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums inline-flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
              <span>{progress.firstTryWins}</span>
              {progress.totalPlayed > 0 && (
                <span className="text-base font-medium text-slate-500">({accuracy}%)</span>
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Rounds Completed</p>
            <p className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
              {progress.roundsCompleted}
            </p>
          </div>
        </div>

        {/* Breakdown */}
        <div className="pt-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Shapes Spotted</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {SHAPES.map((shape) => {
                const count = progress.practicedShapes[shape.id] ?? 0;
                return (
                  <div
                    key={shape.id}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-[#F7F7F4] border border-slate-200/80"
                  >
                    <ShapeSvg
                      shape={shape.id}
                      color={COLORS[1]}
                      size={44}
                      friendlyFace={false}
                    />
                    <span className="text-xs font-semibold text-slate-800">{shape.name}</span>
                    <span className="text-xs text-slate-500 tabular-nums">{count} times</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Colors Spotted</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {COLORS.map((color) => {
                const count = progress.practicedColors[color.id] ?? 0;
                return (
                  <div
                    key={color.id}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-[#F7F7F4] border border-slate-200/80"
                  >
                    <span
                      className="w-9 h-9 rounded-full border-2"
                      style={{
                        backgroundColor: color.fill,
                        borderColor: color.stroke,
                      }}
                    />
                    <span className="text-xs font-semibold text-slate-800">{color.name}</span>
                    <span className="text-xs text-slate-500 tabular-nums">{count} times</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
