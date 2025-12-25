import React from 'react';
import { Wand2 } from 'lucide-react';

export const Header: React.FC = () => (
  <header className="w-full border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
          <Wand2 className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          PixelPerfect <span className="font-light text-indigo-400">AI</span>
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs font-medium px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          Gemini 2.5 Flash Image
        </span>
      </div>
    </div>
  </header>
);
