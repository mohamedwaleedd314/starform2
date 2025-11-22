import React from 'react';
import { EvaluationData } from '../types';
import { DownloadIcon, ExcelIcon, UsersIcon } from './Icons';

interface SessionHistoryProps {
  history: EvaluationData[];
  onExportSession: () => void;
}

const SessionHistory: React.FC<SessionHistoryProps> = ({ history, onExportSession }) => {
  return (
    <div className="h-full flex flex-col gap-6 overflow-y-auto p-6 bg-brand-dark border-l border-brand-purple/20 relative w-[300px]">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-brand-accent">
            <UsersIcon />
            <h2 className="text-lg font-bold">Session History</h2>
        </div>
        <p className="text-xs text-gray-400">Candidates interviewed in this session.</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {history.length === 0 ? (
          <div className="text-center py-10 text-gray-600 border-2 border-dashed border-gray-800 rounded-lg">
            <p className="text-sm">No interviews yet.</p>
            <p className="text-[10px] mt-1">Save a candidate to see them here.</p>
          </div>
        ) : (
          history.map((item, index) => {
             // Calculate Quick Total for display
             let total = 0;
             Object.values(item.scores).forEach(v => {
                 const n = parseInt(v as string);
                 if(!isNaN(n)) total += n;
             });
             Object.values(item.technicalScores).forEach(v => {
                 total += (v as number);
             });

             return (
                <div key={index} className="bg-brand-black border border-brand-purple/20 p-3 rounded hover:border-brand-purple/50 transition-all">
                    <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-white text-sm truncate w-32" title={item.memberName}>{item.memberName || "Unknown"}</h3>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                            item.decision === 'Accept' ? 'bg-green-900/50 text-green-400' :
                            item.decision === 'Reject' ? 'bg-red-900/50 text-red-400' :
                            item.decision === 'Waiting List' ? 'bg-yellow-900/50 text-yellow-400' : 'bg-gray-800 text-gray-400'
                        }`}>
                            {item.decision || "No Decision"}
                        </span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{item.appliedRole || "No Role"}</span>
                        <span className="text-brand-purple font-bold">Score: {total}</span>
                    </div>
                </div>
             );
          })
        )}
      </div>

      <div className="pt-4 border-t border-brand-purple/20">
        <button 
            onClick={onExportSession}
            disabled={history.length === 0}
            className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-brand-purple hover:text-white text-gray-300 px-4 py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <ExcelIcon />
            <span>Export All ({history.length})</span>
        </button>
      </div>
    </div>
  );
};

export default SessionHistory;