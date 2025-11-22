import React, { useMemo } from 'react';
import { FormConfig, EvaluationData } from '../types';
import { StarLogo } from './Icons';

interface FormPreviewProps {
  config: FormConfig;
  data: EvaluationData;
  setData: React.Dispatch<React.SetStateAction<EvaluationData>>;
  exportMode?: boolean;
}

const FormPreview: React.FC<FormPreviewProps> = ({ config, data, setData, exportMode = false }) => {
  
  // Helper to conditionalize styles based on export mode
  const isLight = exportMode;

  const textPrimary = isLight ? "text-black" : "text-white";
  const textSecondary = isLight ? "text-gray-600" : "text-gray-300";
  const textAccent = isLight ? "text-black" : "text-brand-accent";
  const borderPrimary = isLight ? "border-black" : "border-gray-600";
  const borderSecondary = isLight ? "border-gray-300" : "border-gray-700";
  const bgPrimary = isLight ? "bg-white" : "bg-zinc-900";
  const bgSecondary = isLight ? "bg-white" : "bg-brand-dark";
  const bgTertiary = isLight ? "bg-white" : "bg-zinc-950/30";
  
  // Update helpers
  const updateScore = (category: keyof typeof data.scores, value: string) => {
    setData(prev => ({
      ...prev,
      scores: { ...prev.scores, [category]: value }
    }));
  };

  const updateSwot = (category: keyof typeof data.swot, value: string) => {
    setData(prev => ({
      ...prev,
      swot: { ...prev.swot, [category]: value }
    }));
  };

  const updateTechScore = (id: string, value: string) => {
    const numVal = parseInt(value);
    setData(prev => ({
      ...prev,
      technicalScores: { ...prev.technicalScores, [id]: isNaN(numVal) ? 0 : numVal }
    }));
  };

  // Calculate Total Score
  const totalScore = useMemo(() => {
    let total = 0;
    // Sum Quick Eval
    Object.values(data.scores).forEach(val => {
      const n = parseInt(val as string);
      if (!isNaN(n)) total += n;
    });
    // Sum Technical
    Object.values(data.technicalScores).forEach(val => {
      total += (val as number);
    });
    return total;
  }, [data.scores, data.technicalScores]);

  return (
    <div className={`print-container w-full max-w-[210mm] mx-auto min-h-[297mm] shadow-2xl flex flex-col relative ${bgPrimary} ${textPrimary} print:shadow-none print:bg-white print:text-black`}>
      
      {/* Header */}
      <header className="flex items-center justify-between p-8 border-b-2 border-brand-purple print-border">
        <div>
          <h1 className={`text-3xl font-bold uppercase tracking-widest ${textPrimary} print-text-black`}>
            {config.committeeName || "COMMITTEE NAME"}
          </h1>
          <p className={`${textAccent} print-text-black font-medium opacity-80 mt-1`}>
            LEADER EVALUATION FORM | {config.roleName || "ROLE"}
          </p>
        </div>
        <div className="opacity-90">
            <StarLogo className="w-20 h-20 text-brand-purple" />
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 p-8 space-y-8">

        {/* Section 1: Member Info */}
        <section className="space-y-4">
          <h2 className={`text-brand-purple text-lg font-bold border-b ${borderSecondary} print:border-gray-300 pb-1 mb-4 flex justify-between items-end`}>
            <span>01. MEMBER INFORMATION</span>
            <span className="text-xs font-normal text-gray-500">Interview Date: {config.interviewDate}</span>
          </h2>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
                <label className="text-xs uppercase text-gray-500">Member Name</label>
                <input 
                  type="text" 
                  value={data.memberName}
                  onChange={(e) => setData(prev => ({ ...prev, memberName: e.target.value }))}
                  className={`w-full bg-transparent border-b ${borderPrimary} border-dashed h-8 focus:outline-none print:border-black`} 
                />
            </div>
             <div className="space-y-1">
                <label className="text-xs uppercase text-gray-500">Applied Role</label>
                <input 
                  type="text" 
                  value={data.appliedRole}
                  onChange={(e) => setData(prev => ({ ...prev, appliedRole: e.target.value }))}
                  className={`w-full bg-transparent border-b ${borderPrimary} border-dashed h-8 focus:outline-none print:border-black`} 
                />
            </div>
            <div className="col-span-2 space-y-1">
                <label className="text-xs uppercase text-gray-500">Contact Notes / Communication Quality</label>
                <input 
                  type="text" 
                  value={data.contactNotes}
                  onChange={(e) => setData(prev => ({ ...prev, contactNotes: e.target.value }))}
                  className={`w-full bg-transparent border-b ${borderPrimary} border-dashed h-8 focus:outline-none print:border-black`} 
                />
            </div>
          </div>
        </section>

        {/* Section 2: Quick Evaluation */}
        <section className="space-y-4">
          <h2 className={`text-brand-purple text-lg font-bold border-b ${borderSecondary} print:border-gray-300 pb-1 mb-4`}>
            02. QUICK EVALUATION
          </h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            {[
                { id: "firstImpression", en: "First Impression", ar: "" },
                { id: "commitment", en: "Commitment Level", ar: "(الالتزام)" },
                { id: "timeManagement", en: "Time Management", ar: "(إدارة الوقت)" },
                { id: "communication", en: "Communication Style", ar: "(طريقة التواصل)" },
                { id: "adaptability", en: "Ability to Learn", ar: "(قدرة التعلم)" },
            ].map((item, i) => (
                <div key={i} className="flex items-end justify-between gap-4">
                    <span className={`text-sm font-medium ${textSecondary} print-text-black whitespace-nowrap`}>
                        {item.en} <span className="text-xs text-gray-500">{item.ar}</span>
                    </span>
                    <div className={`flex-1 border-b ${borderPrimary} border-dashed h-6 print:border-black relative top-1 flex justify-end px-2 items-center`}>
                        <input 
                           type="number"
                           min="0" max="10"
                           value={data.scores[item.id as keyof typeof data.scores]}
                           onChange={(e) => updateScore(item.id as keyof typeof data.scores, e.target.value)}
                           className="w-8 text-right bg-transparent focus:outline-none text-sm"
                        />
                        <span className="text-xs text-gray-600 ml-1">/ 10</span>
                    </div>
                </div>
            ))}
          </div>
        </section>

        {/* Section 3: SWOT */}
        <section className="space-y-4">
          <h2 className={`text-brand-purple text-lg font-bold border-b ${borderSecondary} print:border-gray-300 pb-1 mb-4`}>
            03. SWOT ANALYSIS
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: "strengths", title: "STRENGTHS (قوة)" },
              { id: "weaknesses", title: "WEAKNESSES (ضعف)" },
              { id: "opportunities", title: "OPPORTUNITIES (فرص)" },
              { id: "threats", title: "THREATS (مخاطر)" }
            ].map((item, i) => (
                <div key={i} className={`border border-brand-purple/30 ${isLight ? 'border-black' : ''} print:border-black p-3 h-32 rounded-sm flex flex-col`}>
                    <label className={`text-xs font-bold ${textAccent} print-text-black block mb-2`}>{item.title}</label>
                    <textarea 
                      value={data.swot[item.id as keyof typeof data.swot]}
                      onChange={(e) => updateSwot(item.id as keyof typeof data.swot, e.target.value)}
                      className="w-full h-full bg-transparent resize-none outline-none text-sm"
                    />
                </div>
            ))}
          </div>
        </section>

        {/* Section 4: Technical Assessment (Dynamic) */}
        <section className="space-y-4 break-inside-avoid">
          <h2 className={`text-brand-purple text-lg font-bold border-b ${borderSecondary} print:border-gray-300 pb-1 mb-4`}>
            04. TECHNICAL ASSESSMENT
          </h2>
          <div className="space-y-6">
             {config.technicalQuestions.length === 0 && (
                 <p className="text-gray-500 italic text-sm">No technical questions configured.</p>
             )}
             {config.technicalQuestions.map((q, index) => (
                 <div key={q.id} className="break-inside-avoid">
                    <div className="flex justify-between items-start mb-2">
                        <div className={`text-sm font-semibold ${textPrimary} print-text-black w-[80%]`}>
                            <span className="text-brand-purple font-bold mr-2 print-text-black">Q{index + 1}.</span>
                            {q.text || "Untitled Question"}
                        </div>
                        <div className={`flex items-center text-xs font-mono border border-gray-600 rounded px-2 py-1 text-gray-400 ${isLight ? 'border-black text-black' : ''} print:border-black print-text-black`}>
                            <span>Points: </span>
                            <input 
                               type="number"
                               min="0"
                               max={q.maxPoints}
                               value={data.technicalScores[q.id] || ''}
                               onChange={(e) => updateTechScore(q.id, e.target.value)}
                               className="w-8 text-center bg-transparent focus:outline-none mx-1 border-b border-gray-500"
                            />
                            <span> / {q.maxPoints}</span>
                        </div>
                    </div>
                    <textarea 
                       placeholder="Candidate answer summary..."
                       className={`w-full h-20 border border-gray-700/50 ${bgTertiary} rounded p-2 text-sm bg-transparent focus:outline-none focus:border-brand-purple print:bg-white print:border-gray-300 ${isLight ? 'border-gray-300' : ''}`}
                    ></textarea>
                 </div>
             ))}
          </div>
          <div className={`flex justify-end mt-4 pt-4 border-t ${borderSecondary} print:border-black`}>
             <div className="text-lg font-bold flex items-center gap-2">
                TOTAL SCORE: 
                <span className={`inline-block w-20 border-b-2 ${isLight ? 'border-black' : 'border-white'} print:border-black text-center`}>
                  {totalScore}
                </span>
             </div>
          </div>
        </section>

         {/* Section 5: Decision */}
        <section className={`break-inside-avoid mt-8 ${bgSecondary} p-6 rounded border border-brand-purple/30 print:bg-white print:border-black ${isLight ? 'border-black' : ''}`}>
            <div className="flex justify-between items-start">
                <div className="space-y-4 w-1/2">
                     <h3 className={`text-sm font-bold uppercase ${textAccent} print-text-black`}>Leader Notes</h3>
                     <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="text-xs w-32">Team Fit:</span>
                            <input 
                              type="text" 
                              value={data.teamFitNotes}
                              onChange={(e) => setData(prev => ({ ...prev, teamFitNotes: e.target.value }))}
                              className="border-b border-gray-600 w-full border-dashed bg-transparent focus:outline-none" 
                            />
                        </div>
                         <div className="flex items-center gap-2">
                            <span className="text-xs w-32">Feedback:</span>
                            <input 
                              type="text" 
                              value={data.feedbackNotes}
                              onChange={(e) => setData(prev => ({ ...prev, feedbackNotes: e.target.value }))}
                              className="border-b border-gray-600 w-full border-dashed bg-transparent focus:outline-none" 
                            />
                        </div>
                     </div>
                </div>
                <div className="w-1/3">
                    <h3 className={`text-sm font-bold uppercase ${textAccent} print-text-black mb-3`}>Final Decision</h3>
                    <div className="space-y-2">
                        {["Accept", "Waiting List", "Reject"].map((label, i) => (
                          <label key={i} className="flex items-center gap-3 cursor-pointer">
                            <input 
                              type="radio" 
                              name="decision"
                              value={label}
                              checked={data.decision === label}
                              onChange={(e) => setData(prev => ({ ...prev, decision: e.target.value as any }))}
                              className="accent-brand-purple w-5 h-5"
                            />
                            <span className="text-sm">{label}</span>
                          </label>
                        ))}
                    </div>
                </div>
            </div>
            <div className={`mt-6 pt-4 border-t ${borderSecondary} print:border-gray-300 flex justify-between items-end`}>
                <div>
                    <p className="text-xs text-gray-500 uppercase mb-1">Evaluated By</p>
                    <p className={`text-lg font-signature text-brand-purple ${isLight ? 'text-black' : ''} print-text-black`}>{config.headName || "________________"}</p>
                </div>
                 <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase mb-1">Signature</p>
                    <p className="w-40 border-b border-gray-500"></p>
                </div>
            </div>
        </section>

      </div>

      {/* Footer */}
      <div className="p-4 text-center text-[10px] text-gray-600 uppercase tracking-widest border-t border-gray-800 print:border-gray-200 mt-auto">
        {config.committeeName} • INTERNAL DOCUMENT • CONFIDENTIAL
      </div>
    </div>
  );
};

export default FormPreview;