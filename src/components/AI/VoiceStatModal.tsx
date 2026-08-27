import React, { useState } from 'react';
import { Mic, MicOff, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useHoopStore } from '../../store/useHoopStore';
import { StatType } from '../../types';

interface VoiceStatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceStatModal: React.FC<VoiceStatModalProps> = ({ isOpen, onClose }) => {
  const { players, logStat } = useHoopStore();
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [parsedResult, setParsedResult] = useState<{
    playerNumber: number | null;
    statType: StatType;
    confidence: number;
    explanation: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleStartSpeech = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Browser Web Speech API not supported on this device. You can type voice transcript manually below!');
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
      };

      recognition.start();
    } catch (err) {
      console.error('Speech recognition error:', err);
      setIsListening(false);
    }
  };

  const parseVoiceText = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setParsedResult(null);

    try {
      const res = await fetch('/api/voice-to-stat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript,
          players: players.map(p => ({ number: p.number, name: p.name, id: p.id }))
        })
      });
      const data = await res.json();
      setParsedResult(data);
    } catch (err) {
      console.error('Voice parse error:', err);
    } finally {
      setLoading(false);
    }
  };

  const confirmAndLogStat = () => {
    if (!parsedResult) return;
    let targetPlayer = players.find(p => p.number === parsedResult.playerNumber);
    if (!targetPlayer) {
      targetPlayer = players[0];
    }

    if (targetPlayer) {
      logStat(targetPlayer.id, parsedResult.statType);
    }

    setTranscript('');
    setParsedResult(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5 border border-slate-200">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Voice-to-Stat Assistant</h2>
              <p className="text-xs text-slate-500">Gemini-Powered Natural Voice Parsing</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-lg">
            ✕
          </button>
        </div>

        {/* Voice Trigger Circle */}
        <div className="flex flex-col items-center justify-center space-y-3 py-4 bg-slate-50 rounded-2xl border border-slate-100">
          <button
            onClick={handleStartSpeech}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform active:scale-90 shadow-xl cursor-pointer ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse shadow-red-500/30' 
                : 'bg-emerald-600 text-white shadow-emerald-600/30 hover:bg-emerald-500'
            }`}
          >
            {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>
          <span className="text-xs font-bold text-slate-700">
            {isListening ? 'Listening... Speak now!' : 'Tap Microphone to Speak Voice Stat'}
          </span>
          <p className="text-[11px] text-slate-500 text-center px-4">
            Example: "Jackson number 10 made a two pointer" or "Number 23 personal foul"
          </p>
        </div>

        {/* Transcript Input & Fallback */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">Transcript or Type Statement:</label>
          <div className="flex space-x-2">
            <input 
              type="text" 
              value={transcript} 
              onChange={e => setTranscript(e.target.value)} 
              placeholder="e.g. Number 10 two point basket made" 
              className="flex-1 p-3 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              onClick={parseVoiceText}
              disabled={loading || !transcript}
              className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
            >
              {loading ? 'Parsing...' : 'Parse Stat'}
            </button>
          </div>
        </div>

        {/* Parsed Result Display */}
        {parsedResult && (
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3 text-xs">
            <div className="flex items-center space-x-2 text-emerald-900 font-extrabold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Parsed Stat Record</span>
            </div>

            <div className="space-y-1 text-slate-800">
              <p><strong>Player:</strong> #{parsedResult.playerNumber || 'Default Player'} ({players.find(p => p.number === parsedResult.playerNumber)?.name || 'Team Player'})</p>
              <p><strong>Stat Action:</strong> <span className="uppercase text-emerald-700 font-bold">{parsedResult.statType}</span></p>
              <p className="text-slate-500 text-[11px]"><strong>AI Confidence:</strong> {(parsedResult.confidence * 100).toFixed(0)}% • {parsedResult.explanation}</p>
            </div>

            <button
              onClick={confirmAndLogStat}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              Confirm & Log to Event
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
