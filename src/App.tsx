/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scale, ListPlus, SplitSquareHorizontal, Workflow, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

type AnalysisType = 'ai_choice' | 'pros_cons' | 'comparison' | 'swot';

const analysisTypes: { id: AnalysisType; label: string; icon: React.ElementType }[] = [
  { id: 'ai_choice', label: "AI's Choice", icon: Sparkles },
  { id: 'pros_cons', label: 'Pros & Cons', icon: ListPlus },
  { id: 'comparison', label: 'Comparison Table', icon: SplitSquareHorizontal },
  { id: 'swot', label: 'SWOT Analysis', icon: Workflow },
];

export default function App() {
  const [decision, setDecision] = useState('');
  const [type, setType] = useState<AnalysisType>('ai_choice');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decision.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ decision, type }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate analysis.');
      }

      setResult(data.result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setDecision('');
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        
        {/* Header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-white shadow-sm ring-1 ring-neutral-200/50 rounded-2xl mb-6">
            <Scale className="w-8 h-8 text-indigo-600" strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-neutral-950 mb-4">
            The Tiebreaker
          </h1>
          <p className="text-lg text-neutral-500 max-w-xl mx-auto">
            Make confident decisions with structured AI analysis. Just tell us what's on your mind.
          </p>
        </header>

        {/* Main Content */}
        <main className="relative z-10">
          <AnimatePresence mode="wait">
            {!result && !isLoading && (
              <motion.form
                key="input-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20, filter: 'blur(4px)' }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="bg-white p-6 md:p-8 rounded-3xl shadow-xl shadow-neutral-200/40 ring-1 ring-neutral-200/50"
              >
                <div className="space-y-8">
                  
                  {/* Textarea */}
                  <div className="space-y-3">
                    <label htmlFor="decision" className="block text-sm font-medium text-neutral-700">
                      What are you trying to decide?
                    </label>
                    <textarea
                      id="decision"
                      value={decision}
                      onChange={(e) => setDecision(e.target.value)}
                      placeholder="e.g., Should I buy a new car or repair my old one?"
                      className="w-full h-32 px-4 py-3 bg-neutral-50 border-0 ring-1 ring-inset ring-neutral-200 rounded-xl focus:ring-2 focus:ring-inset focus:ring-indigo-600 text-base resize-none transition-shadow"
                      autoFocus
                    />
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-neutral-700">
                      Analysis Format
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {analysisTypes.map((t) => {
                        const Icon = t.icon;
                        const isSelected = type === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setType(t.id)}
                            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200 ${
                              isSelected
                                ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 ring-1 ring-indigo-600'
                                : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50'
                            }`}
                          >
                            <Icon className={`w-5 h-5 ${isSelected ? 'text-indigo-600' : 'text-neutral-400'}`} />
                            <span className="font-medium">{t.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100">
                      {error}
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={!decision.trim()}
                      className="w-full flex items-center justify-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white py-4 px-6 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Sparkles className="w-5 h-5" />
                      Break the Tie
                    </button>
                  </div>
                </div>
              </motion.form>
            )}

            {isLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20"
              >
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-6" />
                <p className="text-neutral-500 font-medium">Analyzing your options...</p>
              </motion.div>
            )}

            {result && !isLoading && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl shadow-neutral-200/40 ring-1 ring-neutral-200/50">
                  <div className="prose prose-neutral prose-indigo max-w-none">
                    <ReactMarkdown>{result}</ReactMarkdown>
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-6 py-3 bg-white border border-neutral-200 text-neutral-700 font-medium rounded-full hover:bg-neutral-50 transition-colors shadow-sm"
                  >
                    <RefreshCw className="w-4 h-4" />
                    New Decision
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
