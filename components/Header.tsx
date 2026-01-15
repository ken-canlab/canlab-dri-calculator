
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight">CANLAB DRI Calculator</h1>
              <p className="text-xs text-slate-500 font-medium">Electro-Optical System Performance Modeler</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-600">
            <span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] uppercase tracking-wider">v2.1 Stable</span>
          </div>
        </div>
        <div className="mt-3 p-3 bg-amber-50 border border-amber-100 rounded-lg">
          <p className="text-[10px] text-amber-800 leading-relaxed font-medium">
            <strong>NOTICE:</strong> This program is intended for non-commercial use only. The developer assumes no responsibility for the results generated. 
            If this program violates any patents or intellectual property rights, please contact <a href="mailto:ken@can-lab.co.kr" className="underline font-bold">ken@can-lab.co.kr</a> for immediate resolution.
          </p>
        </div>
      </div>
    </header>
  );
};

export default Header;
