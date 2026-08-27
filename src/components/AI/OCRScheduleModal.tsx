import React, { useState } from 'react';
import { Camera, Upload, Sparkles, CheckCircle2, Calendar } from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';

interface OCRScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OCRScheduleModal: React.FC<OCRScheduleModalProps> = ({ isOpen, onClose }) => {
  const { addEvent } = useHoopStore();
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [sampleText, setSampleText] = useState('');
  const [loading, setLoading] = useState(false);
  const [scannedGames, setScannedGames] = useState<any[]>([]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleScanSchedule = async () => {
    setLoading(true);
    setScannedGames([]);

    try {
      const res = await fetch('/api/ocr-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          sampleText,
        })
      });
      const data = await res.json();
      if (data.games) {
        setScannedGames(data.games);
      }
    } catch (err) {
      console.error('OCR scan error:', err);
    } finally {
      setLoading(false);
    }
  };

  const importGamesToSchedule = async () => {
    for (const g of scannedGames) {
      await addEvent({
        type: 'game',
        title: g.title || 'Scanned NJB Game',
        opponent: g.opponent || 'TBD Opponent',
        location: g.location || 'NJB Chapter Gym',
        date: g.date || '2026-08-25',
        time: g.time || '10:00 AM',
        homeOrAway: g.homeOrAway || 'home',
        status: 'upcoming',
        notes: 'Imported via Gemini OCR Schedule Scanner.'
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 border border-slate-200">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">OCR Schedule Photo Scanner</h2>
              <p className="text-xs text-slate-500">Scan printed schedule sheets or paste schedule text</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-lg">
            ✕
          </button>
        </div>

        {/* File Upload Zone */}
        <div className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-2xl p-6 text-center space-y-3 bg-slate-50/50 transition-all">
          {imageBase64 ? (
            <div className="space-y-2">
              <img src={imageBase64} alt="Schedule preview" className="max-h-36 mx-auto rounded-lg shadow-sm border" />
              <button 
                onClick={() => setImageBase64(null)} 
                className="text-xs text-red-500 font-bold hover:underline"
              >
                Remove Photo
              </button>
            </div>
          ) : (
            <label className="cursor-pointer space-y-2 block">
              <Upload className="w-8 h-8 text-emerald-600 mx-auto" />
              <span className="text-xs font-bold text-slate-700 block">Click or Drag Schedule Photo (PNG/JPG)</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">Or Paste Text Schedule:</label>
          <textarea
            value={sampleText}
            onChange={e => setSampleText(e.target.value)}
            placeholder="e.g. Game 1 vs Irvine Wildcats Aug 15 10:00 AM at Northwood Gym"
            rows={2}
            className="w-full p-3 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <button
          onClick={handleScanSchedule}
          disabled={loading || (!imageBase64 && !sampleText)}
          className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors cursor-pointer flex items-center justify-center space-x-2 text-xs"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{loading ? 'Scanning & Parsing with Gemini...' : 'Scan Schedule with Gemini OCR'}</span>
        </button>

        {/* Scanned Output */}
        {scannedGames.length > 0 && (
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3 text-xs">
            <div className="flex items-center space-x-2 text-emerald-900 font-extrabold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Extracted {scannedGames.length} Game Events</span>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {scannedGames.map((g, idx) => (
                <div key={idx} className="bg-white p-2.5 rounded-xl border border-slate-200 text-slate-800 space-y-1">
                  <span className="font-bold block text-slate-900">{g.title} vs {g.opponent}</span>
                  <span className="text-[11px] text-slate-500 block">{g.date} at {g.time} • {g.location}</span>
                </div>
              ))}
            </div>

            <button
              onClick={importGamesToSchedule}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Import Games into Schedule
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
