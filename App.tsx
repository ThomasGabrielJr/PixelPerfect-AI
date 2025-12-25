import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { LoadingSpinner } from './components/LoadingSpinner';
import { editImageWithGemini } from './services/geminiService';
import { EditState, ViewMode } from './types';
import { 
  ArrowRight, 
  Download, 
  RefreshCcw, 
  Maximize2, 
  Columns, 
  Layout,
  AlertCircle,
  Sparkles,
  Zap,
  Image as LucideImage
} from 'lucide-react';

// Suggested prompts for users
const SUGGESTIONS = [
  "Make image very clear detailed and FHD",
  "Convert to a cyberpunk style sketch",
  "Remove the background",
  "Add a dramatic sunset lighting",
  "Turn this into a vintage oil painting",
  "Fix lighting and improve contrast"
];

const App: React.FC = () => {
  const [state, setState] = useState<EditState>({
    originalImage: null,
    mimeType: '',
    isProcessing: false,
    currentResult: null,
    error: null,
    history: []
  });

  const [prompt, setPrompt] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Split);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleImageSelected = (base64: string, mimeType: string) => {
    setState(prev => ({
      ...prev,
      originalImage: base64,
      mimeType,
      currentResult: null,
      error: null
    }));
  };

  const handleGenerate = async () => {
    if (!state.originalImage || !prompt.trim() || state.isProcessing) return;

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const resultBase64 = await editImageWithGemini(state.originalImage, state.mimeType, prompt);
      
      setState(prev => {
        // If originalImage is null, it means the user hit reset while we were processing.
        // In that case, discard the result to prevent a race condition.
        if (!prev.originalImage) return prev;

        return {
          ...prev,
          isProcessing: false,
          currentResult: resultBase64,
          history: [
            ...prev.history, 
            { 
              id: Date.now().toString(), 
              dataUrl: resultBase64, 
              prompt, 
              timestamp: Date.now() 
            }
          ]
        };
      });
    } catch (err: any) {
      setState(prev => {
        if (!prev.originalImage) return prev;
        
        return { 
          ...prev, 
          isProcessing: false, 
          error: err.message || "Something went wrong while generating the image." 
        };
      });
    }
  };

  const handleReset = () => {
    // Removed window.confirm as it can sometimes be blocked or feel unresponsive
    setState({
      originalImage: null,
      mimeType: '',
      isProcessing: false,
      currentResult: null,
      error: null,
      history: []
    });
    setPrompt('');
  };

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion);
    inputRef.current?.focus();
  };

  const downloadImage = (dataUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Keyboard shortcut to generate
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        handleGenerate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGenerate]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-indigo-500/30">
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-6">
        {!state.originalImage ? (
          <div className="animate-fade-in-up">
            <ImageUploader onImageSelected={handleImageSelected} />
            
            {/* Demo/Intro Section */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mb-4 text-blue-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Enhance Details</h3>
                <p className="text-gray-400 text-sm">Make blurry images clear, upscale resolution, and improve overall fidelity with a single prompt.</p>
              </div>
              <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mb-4 text-purple-400">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Fast Editing</h3>
                <p className="text-gray-400 text-sm">Powered by Gemini 2.5 Flash, edits happen in seconds. Just describe what you want to change.</p>
              </div>
              <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mb-4 text-green-400">
                  <LucideImage className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Creative Transformation</h3>
                <p className="text-gray-400 text-sm">Change styles, remove objects, add elements, or completely reimagine your scene.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-4 bg-gray-900 p-2 rounded-xl border border-gray-800">
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => setViewMode(ViewMode.Split)}
                  className={`p-2 rounded-lg transition-colors ${viewMode === ViewMode.Split ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                  title="Split View"
                >
                  <Columns className="w-5 h-5" />
                </button>
                <button 
                  type="button"
                  onClick={() => setViewMode(ViewMode.Single)}
                  className={`p-2 rounded-lg transition-colors ${viewMode === ViewMode.Single ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                  title="Single View (Result Only)"
                >
                  <Maximize2 className="w-5 h-5" />
                </button>
                 <button 
                  type="button"
                  onClick={() => setViewMode(ViewMode.Compare)}
                  className={`p-2 rounded-lg transition-colors ${viewMode === ViewMode.Compare ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                  title="Compare (Stacked)"
                >
                  <Layout className="w-5 h-5" />
                </button>
              </div>

              <button 
                type="button"
                onClick={handleReset}
                className="text-gray-400 hover:text-red-400 text-sm font-medium px-3 py-1 hover:bg-red-400/10 rounded-lg transition-colors flex items-center gap-2"
              >
                <RefreshCcw className="w-4 h-4" />
                Start Over
              </button>
            </div>

            {/* Main Canvas Area */}
            <div className={`flex-1 min-h-0 bg-gray-900/50 rounded-2xl border border-gray-800 overflow-hidden relative ${state.isProcessing ? 'cursor-wait' : ''}`}>
               {state.isProcessing && (
                  <div className="absolute inset-0 z-20 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center">
                    <LoadingSpinner />
                  </div>
                )}
                
                <div className="h-full w-full p-4 overflow-auto custom-scrollbar">
                  {viewMode === ViewMode.Split && (
                     <div className="flex h-full gap-4 items-center justify-center">
                        <div className="flex-1 h-full flex flex-col">
                           <span className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-semibold">Original</span>
                           <div className="flex-1 relative bg-black/40 rounded-xl overflow-hidden border border-gray-800 shadow-inner">
                              <img src={state.originalImage} alt="Original" className="absolute inset-0 w-full h-full object-contain" />
                           </div>
                        </div>
                        <div className="w-12 flex items-center justify-center text-gray-600">
                          <ArrowRight className="w-6 h-6" />
                        </div>
                        <div className="flex-1 h-full flex flex-col">
                           <span className="text-xs text-indigo-400 mb-2 uppercase tracking-wider font-semibold">Result</span>
                           <div className="flex-1 relative bg-black/40 rounded-xl overflow-hidden border border-gray-800 shadow-inner group">
                              {state.currentResult ? (
                                <>
                                  <img src={state.currentResult} alt="Edited" className="absolute inset-0 w-full h-full object-contain" />
                                  <button 
                                    type="button"
                                    onClick={() => state.currentResult && downloadImage(state.currentResult, 'edited-image.png')}
                                    className="absolute top-4 right-4 bg-black/60 hover:bg-indigo-600 text-white p-2 rounded-lg backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
                                  >
                                    <Download className="w-5 h-5" />
                                  </button>
                                </>
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-600">
                                  <p className="text-sm">Preview will appear here</p>
                                </div>
                              )}
                           </div>
                        </div>
                     </div>
                  )}

                  {viewMode === ViewMode.Single && (
                    <div className="h-full flex flex-col">
                       <span className="text-xs text-indigo-400 mb-2 uppercase tracking-wider font-semibold">Result</span>
                        <div className="flex-1 relative bg-black/40 rounded-xl overflow-hidden border border-gray-800 shadow-inner group">
                            {state.currentResult ? (
                                <>
                                  <img src={state.currentResult} alt="Edited" className="absolute inset-0 w-full h-full object-contain" />
                                  <button 
                                    type="button"
                                    onClick={() => state.currentResult && downloadImage(state.currentResult, 'edited-image.png')}
                                    className="absolute top-4 right-4 bg-black/60 hover:bg-indigo-600 text-white p-2 rounded-lg backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
                                  >
                                    <Download className="w-5 h-5" />
                                  </button>
                                </>
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-600">
                                  <p className="text-sm">No edit generated yet. Enter a prompt below.</p>
                                </div>
                              )}
                        </div>
                    </div>
                  )}

                  {viewMode === ViewMode.Compare && (
                    <div className="flex flex-col gap-8 h-full">
                       <div className="flex-1 relative bg-black/40 rounded-xl overflow-hidden border border-gray-800 shadow-inner">
                          <span className="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-xs rounded backdrop-blur-md">Original</span>
                          <img src={state.originalImage} alt="Original" className="w-full h-full object-contain" />
                       </div>
                       <div className="flex-1 relative bg-black/40 rounded-xl overflow-hidden border border-gray-800 shadow-inner group">
                           <span className="absolute top-2 left-2 px-2 py-1 bg-indigo-600/80 text-white text-xs rounded backdrop-blur-md">Result</span>
                          {state.currentResult ? (
                              <>
                                <img src={state.currentResult} alt="Edited" className="w-full h-full object-contain" />
                                <button 
                                  type="button"
                                  onClick={() => state.currentResult && downloadImage(state.currentResult, 'edited-image.png')}
                                  className="absolute top-4 right-4 bg-black/60 hover:bg-indigo-600 text-white p-2 rounded-lg backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
                                >
                                  <Download className="w-5 h-5" />
                                </button>
                              </>
                            ) : (
                              <div className="flex h-full items-center justify-center text-gray-600">
                                <p className="text-sm">Preview will appear here</p>
                              </div>
                            )}
                       </div>
                    </div>
                  )}
                </div>
            </div>

            {/* Error Message */}
            {state.error && (
              <div className="mt-4 p-4 bg-red-900/20 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm">{state.error}</p>
              </div>
            )}

            {/* Prompt Input Area */}
            <div className="mt-4">
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-2 flex items-center shadow-2xl focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                <div className="p-3 bg-gray-800 rounded-xl mr-2">
                   <Sparkles className="w-5 h-5 text-indigo-400" />
                </div>
                <input 
                  ref={inputRef}
                  type="text" 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your edit (e.g., 'Make image very clear detailed and FHD')"
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-500 h-10"
                  disabled={state.isProcessing}
                />
                <button 
                  type="button"
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || state.isProcessing}
                  className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
                    !prompt.trim() || state.isProcessing
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                  }`}
                >
                  Generate
                </button>
              </div>
              
              {/* Suggestions Chips */}
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                 {SUGGESTIONS.map((s, i) => (
                   <button
                    key={i}
                    type="button"
                    onClick={() => handleSuggestionClick(s)}
                    className="whitespace-nowrap px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-full text-xs text-gray-300 transition-colors"
                   >
                    {s}
                   </button>
                 ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;