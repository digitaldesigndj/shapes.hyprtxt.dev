import React, {useState} from 'react';
import {Volume2} from 'lucide-react';
import {
  COLORS,
  ColorItem,
  QuizSettings,
  SHAPES,
  ShapeItem,
} from '../data/shapesAndColors';
import {playTapChime, speakPrompt} from '../utils/sound';
import {ShapeSvg} from './ShapeSvg';

interface ExploreBoardProps {
  settings: QuizSettings;
}

export const ExploreBoard: React.FC<ExploreBoardProps> = ({settings}) => {
  const [selectedColor, setSelectedColor] = useState<ColorItem>(COLORS[1]); // Blue
  const [selectedShape, setSelectedShape] = useState<ShapeItem>(SHAPES[3]); // Star
  const [poppedShapeId, setPoppedShapeId] = useState<string | null>(null);

  const handleSelectColor = (color: ColorItem) => {
    setSelectedColor(color);
    playTapChime(settings.soundEffectsEnabled);
    speakPrompt(`${color.name}! ${color.example}`, settings.voiceEnabled);
  };

  const handleTapShape = (shape: ShapeItem) => {
    setSelectedShape(shape);
    setPoppedShapeId(shape.id);
    window.setTimeout(() => {
      setPoppedShapeId((curr) => (curr === shape.id ? null : curr));
    }, 420);

    playTapChime(settings.soundEffectsEnabled);
    speakPrompt(
      `${selectedColor.name} ${shape.name}! ${shape.fact}`,
      settings.voiceEnabled,
    );
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-8 md:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900">
            Explore &amp; Paint Board
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            Pick any color swatch to paint all the shapes, then tap a shape to hear its name and
            story.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            speakPrompt(
              `This is a ${selectedColor.name} ${selectedShape.name}. ${selectedShape.fact}`,
              true,
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Volume2 className="w-4 h-4 text-sky-600" />
          <span>Read Current Choice</span>
        </button>
      </div>

      {/* Color Swatch Row */}
      <div className="mt-7">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">
          1. Pick a Color ({selectedColor.name} selected)
        </h2>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
          {COLORS.map((color) => {
            const active = color.id === selectedColor.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => handleSelectColor(color)}
                className={`flex flex-col items-center gap-2 p-3 rounded-2xl border bg-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                  active
                    ? 'border-slate-900 ring-2 ring-slate-900/15 -translate-y-0.5 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className="w-11 h-11 rounded-full border-2"
                  style={{
                    backgroundColor: color.fill,
                    borderColor: color.stroke,
                  }}
                />
                <span className="text-sm font-semibold text-slate-800">{color.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shape Soundboard Grid */}
      <div className="mt-8">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">
          2. Tap Any Shape to Hear &amp; Learn
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {SHAPES.map((shape) => {
            const active = shape.id === selectedShape.id;
            const popped = poppedShapeId === shape.id;
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => handleTapShape(shape)}
                className={`flex flex-col items-center justify-center gap-3 p-6 rounded-3xl border bg-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                  popped ? 'animate-pop' : ''
                } ${
                  active
                    ? 'border-slate-900 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:-translate-y-0.5'
                }`}
              >
                <ShapeSvg
                  shape={shape.id}
                  color={selectedColor}
                  size={104}
                  friendlyFace={settings.friendlyFaces}
                />
                <span className="font-display text-lg font-bold text-slate-900">
                  {shape.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Spotlight Strip */}
      <div className="mt-8 bg-white rounded-3xl border border-slate-200 p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
        <div className="p-4 rounded-2xl bg-[#F7F7F4] border border-slate-200/80 shrink-0">
          <ShapeSvg
            shape={selectedShape.id}
            color={selectedColor}
            size={96}
            friendlyFace={settings.friendlyFaces}
          />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h3 className="font-display text-2xl font-bold text-slate-900">
            {selectedColor.name} {selectedShape.name}
          </h3>
          <p className="mt-1.5 text-base text-slate-700">
            {selectedShape.fact} {selectedShape.example}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            <span className="font-semibold text-slate-700">Together idea: </span>
            {selectedShape.parentTip}
          </p>
        </div>
      </div>
    </section>
  );
};
