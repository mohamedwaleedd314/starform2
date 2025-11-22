import React, { useState } from 'react';
import { FormConfig, TechnicalQuestion } from '../types';
import { TrashIcon, PlusIcon, HelpCircleIcon, XIcon } from './Icons';

interface FormEditorProps {
  config: FormConfig;
  setConfig: React.Dispatch<React.SetStateAction<FormConfig>>;
}

const FormEditor: React.FC<FormEditorProps> = ({ config, setConfig }) => {
  const [showGuide, setShowGuide] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: value }));
  };

  const addQuestion = () => {
    const newQuestion: TechnicalQuestion = {
      id: Date.now().toString(),
      text: "",
      maxPoints: 5
    };
    setConfig(prev => ({
      ...prev,
      technicalQuestions: [...prev.technicalQuestions, newQuestion]
    }));
  };

  const removeQuestion = (id: string) => {
    setConfig(prev => ({
      ...prev,
      technicalQuestions: prev.technicalQuestions.filter(q => q.id !== id)
    }));
  };

  const updateQuestion = (id: string, field: keyof TechnicalQuestion, value: any) => {
    setConfig(prev => ({
      ...prev,
      technicalQuestions: prev.technicalQuestions.map(q => 
        q.id === id ? { ...q, [field]: value } : q
      )
    }));
  };

  const GAS_SCRIPT = `
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. Determine Sheet Name based on Committee
  const sheetName = data.committeeName || "General Submissions";
  
  // 2. Get or Create Sheet
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    // Initialize Headers
    sheet.appendRow([
      "Timestamp", "Member Name", "Applied Role", "Total Score", "Decision", 
      "Head Name", "First Impression", "Commitment", "Time Mgmt", 
      "Communication", "Adaptability", "Strengths", "Weaknesses", "Leader Notes"
    ]);
    sheet.setFrozenRows(1);
  }
  
  // 3. Append Data
  sheet.appendRow([
    new Date().toLocaleString(),
    data.memberName,
    data.appliedRole,
    data.totalScore,
    data.decision,
    data.headName,
    data.scores.firstImpression,
    data.scores.commitment,
    data.scores.timeManagement,
    data.scores.communication,
    data.scores.adaptability,
    data.swot.strengths,
    data.swot.weaknesses,
    data.teamFitNotes + " | " + data.feedbackNotes
  ]);
  
  return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
}
  `.trim();

  return (
    <div className="h-full flex flex-col gap-6 overflow-y-auto p-6 bg-brand-dark border-r border-brand-purple/20 relative">
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-brand-accent">Configuration / الإعدادات</h2>
        <p className="text-xs text-gray-400">Set up the committee details and questions.</p>
      </div>

      {/* Metadata Section */}
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Committee Name</label>
          <input
            type="text"
            name="committeeName"
            value={config.committeeName}
            onChange={handleInputChange}
            placeholder="e.g. Star AI Committee"
            className="w-full bg-brand-black border border-brand-purple/30 rounded p-2 text-white focus:border-brand-purple focus:outline-none transition-colors"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Role / Purpose</label>
          <input
            type="text"
            name="roleName"
            value={config.roleName}
            onChange={handleInputChange}
            placeholder="e.g. HR Member, Technical Lead"
            className="w-full bg-brand-black border border-brand-purple/30 rounded p-2 text-white focus:border-brand-purple focus:outline-none transition-colors"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Head Name</label>
          <input
            type="text"
            name="headName"
            value={config.headName}
            onChange={handleInputChange}
            placeholder="e.g. Ahmed Ali"
            className="w-full bg-brand-black border border-brand-purple/30 rounded p-2 text-white focus:border-brand-purple focus:outline-none transition-colors"
          />
        </div>
      </div>

      <hr className="border-brand-purple/20" />

      {/* Google Sheets Integration */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-brand-accent">Google Sheets Integration</h3>
            <button 
                onClick={() => setShowGuide(true)}
                className="text-xs text-brand-purple flex items-center gap-1 hover:underline"
            >
                <HelpCircleIcon /> Setup Guide
            </button>
        </div>
        <p className="text-[10px] text-gray-400">Paste your Apps Script Web App URL to save submissions.</p>
        <input
          type="text"
          name="submissionUrl"
          value={config.submissionUrl || ''}
          onChange={handleInputChange}
          placeholder="https://script.google.com/macros/s/..."
          className="w-full bg-brand-black border border-brand-purple/30 rounded p-2 text-xs text-white focus:border-brand-purple focus:outline-none transition-colors break-all"
        />
      </div>

      <hr className="border-brand-purple/20" />

      {/* Technical Questions Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold text-brand-accent">Technical Questions</h3>
          <button 
            onClick={addQuestion}
            className="flex items-center gap-2 text-xs bg-brand-purple hover:bg-brand-purpleDark text-white px-3 py-1.5 rounded transition-all"
          >
            <PlusIcon /> Add Question
          </button>
        </div>

        <div className="space-y-3">
          {config.technicalQuestions.map((q, index) => (
            <div key={q.id} className="bg-brand-black border border-brand-purple/20 p-3 rounded group">
              <div className="flex gap-2 items-start">
                <span className="text-brand-purple font-mono text-sm pt-2">{index + 1}.</span>
                <div className="flex-1 space-y-2">
                  <input
                    type="text"
                    value={q.text}
                    onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                    placeholder="Enter question here..."
                    className="w-full bg-transparent border-b border-gray-700 focus:border-brand-purple text-sm p-1 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-500">Max Points:</label>
                    <input
                      type="number"
                      value={q.maxPoints}
                      onChange={(e) => updateQuestion(q.id, 'maxPoints', parseInt(e.target.value) || 0)}
                      className="w-16 bg-transparent border border-gray-700 rounded text-xs p-1 text-center focus:border-brand-purple focus:outline-none"
                    />
                  </div>
                </div>
                <button 
                  onClick={() => removeQuestion(q.id)}
                  className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-brand-dark border border-brand-purple/40 rounded-lg shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-white/10">
                    <h3 className="text-white font-bold text-lg">Google Sheets Integration Guide</h3>
                    <button onClick={() => setShowGuide(false)} className="text-gray-400 hover:text-white">
                        <XIcon />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto space-y-4 text-sm text-gray-300">
                    <ol className="list-decimal list-inside space-y-2 marker:text-brand-purple">
                        <li>Create a new <strong>Google Sheet</strong>.</li>
                        <li>Go to <strong>Extensions &gt; Apps Script</strong>.</li>
                        <li>Delete any code there and paste the script below.</li>
                        <li>Click <strong>Deploy &gt; New deployment</strong>.</li>
                        <li>Select type <strong>Web app</strong>.</li>
                        <li>Set <strong>Who has access</strong> to <strong>"Anyone"</strong>.</li>
                        <li>Click <strong>Deploy</strong>, copy the Web App URL, and paste it into the input field on the left.</li>
                    </ol>
                    
                    <div className="relative mt-4">
                        <div className="absolute top-0 right-0 bg-brand-purple/20 text-xs px-2 py-1 rounded-bl text-brand-accent">Apps Script Code</div>
                        <pre className="bg-black p-4 rounded border border-gray-700 text-xs font-mono overflow-x-auto text-green-400 select-all">
{GAS_SCRIPT}
                        </pre>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        * This script automatically creates a new sheet tab for each Committee Name you enter in the form configuration.
                    </p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default FormEditor;