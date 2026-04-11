import React from 'react';

export default function Navbar({ currentScreen, onBack }) {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {currentScreen === 'dashboard' && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-sm text-muted hover:text-navy transition-colors mr-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Edit Details
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-navy leading-none">ExportMitra</h1>
              <p className="text-[10px] text-muted leading-none mt-0.5">Customs Document Maker</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {currentScreen === 'dashboard' && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-success bg-success-light px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse"></span>
              5 Documents Ready
            </span>
          )}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-navy to-accent flex items-center justify-center text-white text-xs font-bold">
            PT
          </div>
        </div>
      </div>
    </nav>
  );
}
