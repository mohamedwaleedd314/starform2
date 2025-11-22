import React, { useState, useRef } from 'react';
import FormEditor from './components/FormEditor';
import FormPreview from './components/FormPreview';
import SessionHistory from './components/SessionHistory';
import { FormConfig, INITIAL_CONFIG, EvaluationData, INITIAL_DATA } from './types';
import { PrinterIcon, StarLogo, DownloadIcon, ResetIcon, SheetIcon, CheckIcon, ExcelIcon, UserPlusIcon, HistoryIcon } from './components/Icons';

declare global {
  interface Window {
    html2canvas: any;
    jspdf: any;
    XLSX: any;
  }
}

function App() {
  const [config, setConfig] = useState<FormConfig>(INITIAL_CONFIG);
  const [data, setData] = useState<EvaluationData>(INITIAL_DATA);
  const [history, setHistory] = useState<EvaluationData[]>([]);
  const [showHistory, setShowHistory] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const previewRef = useRef<HTMLDivElement>(null);
  
  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset the form configuration and data? All changes will be lost.")) {
      setConfig(INITIAL_CONFIG);
      setData(INITIAL_DATA);
      setHistory([]);
      setSaveStatus('idle');
    }
  };

  const handleNewCandidate = () => {
    if (data.memberName && window.confirm("Start new candidate? Ensure you have saved the current one.")) {
       setData(INITIAL_DATA);
       setSaveStatus('idle');
    } else if (!data.memberName) {
       setData(INITIAL_DATA);
       setSaveStatus('idle');
    }
  };

  const calculateTotalScore = (d: EvaluationData) => {
      let total = 0;
      Object.values(d.scores).forEach(val => {
        const n = parseInt(val as string);
        if (!isNaN(n)) total += n;
      });
      Object.values(d.technicalScores).forEach(val => {
        total += (val as number);
      });
      return total;
  };

  const handleSaveToSheets = async () => {
    if (!config.submissionUrl) {
      alert("Please configure a Google Sheets Web App URL in the settings first.");
      return;
    }

    setIsSaving(true);
    setSaveStatus('idle');

    try {
      const totalScore = calculateTotalScore(data);

      const payload = {
        ...data,
        totalScore,
        committeeName: config.committeeName,
        committeeRole: config.roleName,
        headName: config.headName,
        interviewDate: config.interviewDate,
        timestamp: new Date().toISOString()
      };

      await fetch(config.submissionUrl, {
        method: 'POST',
        body: JSON.stringify(payload),
        mode: 'no-cors', 
        headers: {
          'Content-Type': 'application/json',
        },
      });

      setSaveStatus('success');
      
      // Add to local history on successful save
      setHistory(prev => [...prev, data]);

      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error("Failed to save", error);
      setSaveStatus('error');
      alert("Failed to save to Google Sheets. Check console for details.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportExcel = (dataToExport: EvaluationData = data, filenamePrefix?: string) => {
    const totalScore = calculateTotalScore(dataToExport);

    // Prepare flat data object for Excel
    const exportData: Record<string, any> = {
      "Member Name": dataToExport.memberName,
      "Applied Role": dataToExport.appliedRole,
      "Committee": config.committeeName,
      "Head Name": config.headName,
      "Interview Date": config.interviewDate,
      "Total Score": totalScore,
      "Decision": dataToExport.decision,
      "First Impression (10)": dataToExport.scores.firstImpression,
      "Commitment (10)": dataToExport.scores.commitment,
      "Time Management (10)": dataToExport.scores.timeManagement,
      "Communication (10)": dataToExport.scores.communication,
      "Adaptability (10)": dataToExport.scores.adaptability,
    };

    // Dynamically add technical questions
    config.technicalQuestions.forEach((q, idx) => {
        exportData[`Tech Q${idx + 1}: ${q.text.substring(0, 20)}... (${q.maxPoints})`] = dataToExport.technicalScores[q.id] || 0;
    });

    // Add remaining text fields
    exportData["Strengths"] = dataToExport.swot.strengths;
    exportData["Weaknesses"] = dataToExport.swot.weaknesses;
    exportData["Opportunities"] = dataToExport.swot.opportunities;
    exportData["Threats"] = dataToExport.swot.threats;
    exportData["Team Fit Notes"] = dataToExport.teamFitNotes;
    exportData["Feedback Notes"] = dataToExport.feedbackNotes;

    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.json_to_sheet([exportData]);
    const wscols = Object.keys(exportData).map(key => ({ wch: Math.max(key.length + 5, 15) }));
    ws['!cols'] = wscols;

    window.XLSX.utils.book_append_sheet(wb, ws, "Evaluation");
    const fname = filenamePrefix || dataToExport.memberName || "evaluation";
    window.XLSX.writeFile(wb, `${fname.replace(/\s+/g, '_')}.xlsx`);
  };

  const handleExportSessionExcel = () => {
    if (history.length === 0) return;

    const exportRows = history.map(h => {
        const totalScore = calculateTotalScore(h);
        const row: Record<string, any> = {
            "Member Name": h.memberName,
            "Applied Role": h.appliedRole,
            "Committee": config.committeeName,
            "Head Name": config.headName,
            "Interview Date": config.interviewDate,
            "Total Score": totalScore,
            "Decision": h.decision,
            "First Impression": h.scores.firstImpression,
            "Commitment": h.scores.commitment,
            "Time Mgmt": h.scores.timeManagement,
            "Communication": h.scores.communication,
            "Adaptability": h.scores.adaptability,
        };
        config.technicalQuestions.forEach((q, idx) => {
            row[`Tech Q${idx + 1}`] = h.technicalScores[q.id] || 0;
        });
        row["Strengths"] = h.swot.strengths;
        row["Weaknesses"] = h.swot.weaknesses;
        row["Notes"] = h.teamFitNotes + " | " + h.feedbackNotes;
        return row;
    });

    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.json_to_sheet(exportRows);
    window.XLSX.utils.book_append_sheet(wb, ws, "Session History");
    window.XLSX.writeFile(wb, `${config.committeeName.replace(/\s+/g, '_')}_Session_Report.xlsx`);
  };

  const handleExportPDF = async () => {
    if (!previewRef.current || isExporting) return;
    
    setIsExporting(true);
    
    setTimeout(async () => {
      try {
        const element = previewRef.current;
        if (!element) return;

        const canvas = await window.html2canvas(element, {
          scale: 2, 
          useCORS: true,
          backgroundColor: '#ffffff', 
        });

        const imgData = canvas.toDataURL('image/png');
        
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });

        const imgWidth = 210; 
        const pageHeight = 297; 
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        const fileName = data.memberName 
          ? `${data.memberName.replace(/\s+/g, '_')}_Evaluation.pdf` 
          : `${config.committeeName.replace(/\s+/g, '_')}_form.pdf`;

        pdf.save(fileName);
      } catch (error) {
        console.error("Export failed", error);
        alert("Failed to export PDF.");
      } finally {
        setIsExporting(false);
      }
    }, 100); 
  };

  return (
    <div className="flex h-screen w-full bg-brand-black">
      
      {/* Left Sidebar: Editor (Hidden on Print) */}
      <div className="w-[350px] xl:w-[400px] h-full no-print flex-shrink-0 shadow-2xl z-10">
        <FormEditor config={config} setConfig={setConfig} />
      </div>

      {/* Main Content: Preview Area */}
      <div className="flex-1 h-full overflow-y-auto bg-gray-900/50 flex flex-col relative print:bg-white print:p-0 print:overflow-visible print:h-auto print:w-full print:block">
        
        {/* Toolbar (Hidden on Print) */}
        <div className="no-print sticky top-0 z-20 bg-brand-black/80 backdrop-blur-md border-b border-brand-purple/20 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <StarLogo className="w-6 h-6" />
            <span className="font-bold text-gray-200 hidden sm:inline">Form Builder</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
            
            <button 
              onClick={handleNewCandidate}
              className="flex items-center gap-2 bg-brand-purple hover:bg-brand-purpleDark text-white px-3 py-2 rounded-lg font-medium transition-all shadow-lg shadow-brand-purple/20 mr-2 whitespace-nowrap"
              title="Clear form for next candidate"
            >
              <UserPlusIcon />
              <span className="hidden lg:inline">New Candidate</span>
            </button>

            {/* Save Actions Group */}
            <div className="flex bg-gray-800 rounded-lg border border-gray-700 mr-2 whitespace-nowrap">
              <button 
                onClick={handleSaveToSheets}
                disabled={isSaving || !config.submissionUrl}
                className={`flex items-center gap-2 px-3 py-2 rounded-l-lg font-medium transition-all border-r border-gray-700 ${
                  saveStatus === 'success' 
                    ? 'bg-green-900/30 text-green-400' 
                    : 'hover:bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
                title={!config.submissionUrl ? "Add Sheet URL in settings first" : "Save to Google Sheets & Log to History"}
              >
                {isSaving ? <span className="animate-pulse text-xs">Saving...</span> : saveStatus === 'success' ? <CheckIcon /> : <SheetIcon />}
                <span className="hidden md:inline">Sheets</span>
              </button>

              <button 
                onClick={() => handleExportExcel(data)}
                className="flex items-center gap-2 px-3 py-2 rounded-r-lg font-medium transition-all hover:bg-gray-700 text-white"
                title="Export Current as Excel"
              >
                <ExcelIcon />
                <span className="hidden md:inline">Excel</span>
              </button>
            </div>

            <button 
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all border border-gray-700 disabled:opacity-50 whitespace-nowrap"
            >
              {isExporting ? <span className="animate-pulse">Processing...</span> : <><DownloadIcon /><span className="hidden xl:inline">PDF</span></>}
            </button>

            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all border border-gray-700 whitespace-nowrap"
            >
              <PrinterIcon />
              <span className="hidden xl:inline">Print</span>
            </button>

             <button 
              onClick={() => setShowHistory(!showHistory)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-all border border-gray-700 ml-2 ${showHistory ? 'bg-brand-purple text-white' : 'bg-gray-800 text-gray-400'}`}
              title="Toggle History Panel"
            >
              <HistoryIcon />
            </button>
          </div>
        </div>

        {/* Preview Container */}
        <div className="flex-1 p-8 print:p-0 print:w-full flex justify-center">
           <div ref={previewRef} className="w-full max-w-[210mm]">
              <FormPreview 
                config={config} 
                data={data} 
                setData={setData}
                exportMode={isExporting} 
              />
           </div>
        </div>

      </div>

      {/* Right Sidebar: Session History (Collapsible) */}
      {showHistory && (
        <div className="no-print flex-shrink-0 shadow-2xl z-10 hidden md:block">
           <SessionHistory history={history} onExportSession={handleExportSessionExcel} />
        </div>
      )}
    </div>
  );
}

export default App;