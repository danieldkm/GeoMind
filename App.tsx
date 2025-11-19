import React, { useState, useEffect, useCallback } from 'react';
import { MapComponent } from './components/MapContainer';
import { MessageList } from './components/MessageList';
import { sendMessageToGemini } from './services/geminiService';
import { Message, ModelType, UserLocation } from './types';
import { MODEL_CONFIGS } from './constants';
import { Send, Map as MapIcon, Sparkles, Navigation, Info } from 'lucide-react';

type GeoPermissionState = 'granted' | 'denied' | 'prompt';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [modelType, setModelType] = useState<ModelType>(ModelType.FlashMaps);
  const [permissionState, setPermissionState] = useState<GeoPermissionState>('prompt');

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setPermissionState('granted');
        },
        (error) => {
          console.error("Error getting location", error);
          setPermissionState('denied');
        }
      );
    }
  }, []);

  const handleSendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Optimistic AI message
    const tempId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: tempId,
      role: 'model',
      text: '',
      timestamp: Date.now(),
      isThinking: true
    }]);

    try {
      const response = await sendMessageToGemini(
        messages.concat(userMessage), // Pass history including new msg
        input,
        modelType,
        location || undefined
      );

      setMessages(prev => prev.map(msg => 
        msg.id === tempId 
          ? { ...msg, text: response.text, isThinking: false, groundingChunks: response.groundingChunks } 
          : msg
      ));

    } catch (error) {
      setMessages(prev => prev.map(msg => 
        msg.id === tempId 
          ? { ...msg, text: "Sorry, something went wrong.", isThinking: false } 
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, modelType, location]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-950 text-slate-200 font-sans">
      
      {/* Left Sidebar: Chat Interface */}
      <div className="w-full md:w-[450px] flex flex-col h-full border-r border-slate-800 bg-slate-900/95 backdrop-blur-sm z-10 shadow-2xl relative">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Navigation size={20} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">GeoMind</h1>
              <p className="text-xs text-slate-400">AI Powered Map Assistant</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             {location ? (
               <span className="flex items-center text-[10px] text-emerald-400 bg-emerald-950/50 px-2 py-1 rounded-full border border-emerald-900">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2 animate-pulse"></span>
                 GPS Active
               </span>
             ) : (
               <span className="flex items-center text-[10px] text-amber-400 bg-amber-950/50 px-2 py-1 rounded-full border border-amber-900">
                 <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-2"></span>
                 GPS Inactive
               </span>
             )}
          </div>
        </div>

        {/* Model Toggle */}
        <div className="p-3 bg-slate-900/50 border-b border-slate-800">
           <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
             <button
                onClick={() => setModelType(ModelType.FlashMaps)}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                  modelType === ModelType.FlashMaps 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
             >
               <MapIcon size={14} />
               Live Maps & Search
             </button>
             <button
                onClick={() => setModelType(ModelType.Pro)}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
                  modelType === ModelType.Pro
                  ? 'bg-purple-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
             >
               <Sparkles size={14} />
               Pro Reasoning
             </button>
           </div>
           <div className="mt-2 flex items-start gap-2 text-[10px] text-slate-500 px-1">
             <Info size={12} className="mt-0.5 shrink-0" />
             <p>{MODEL_CONFIGS[modelType].description}</p>
           </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-hidden relative flex flex-col bg-slate-900">
          <MessageList messages={messages} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={modelType === ModelType.FlashMaps ? "Ask for places nearby..." : "Ask a complex question..."}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-500 text-slate-200 placeholder-slate-500 resize-none h-[60px] overflow-hidden"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all"
            >
              <Send size={16} />
            </button>
          </div>
          <div className="mt-2 text-center">
             <p className="text-[10px] text-slate-600">
               Gemini can make mistakes. Verify important location info.
             </p>
          </div>
        </div>
      </div>

      {/* Right Side: Interactive Map */}
      <div className="hidden md:block flex-1 h-full relative bg-slate-950">
        <MapComponent userLocation={location} />
        
        {/* Floating Status Card */}
        {!location && (
           <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[500] bg-slate-900/90 backdrop-blur-md border border-slate-700 p-6 rounded-2xl shadow-2xl text-center max-w-sm">
             <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
               <Navigation size={24} />
             </div>
             <h3 className="text-lg font-semibold text-white mb-2">Location Access Needed</h3>
             <p className="text-sm text-slate-400 mb-4">
               To provide real-time local recommendations, please allow location access in your browser.
             </p>
           </div>
        )}
      </div>

      {/* Mobile Map Toggle (if needed in future, for now simple split) */}
      {/* On Mobile, we might want to just show chat or toggle. 
          For this demo, we stick to responsive split where map hides on small screens as per 'hidden md:block' above. 
          Mobile users get a pure chat experience which is valid for "Chatbot" requirement.
      */}
    </div>
  );
};

export default App;