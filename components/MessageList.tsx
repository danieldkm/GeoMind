import React, { useEffect, useRef } from 'react';
import { Message, GroundingChunk } from '../types';
import ReactMarkdown from 'react-markdown';
import { Bot, User, MapPin, ExternalLink, Search } from 'lucide-react';

interface MessageListProps {
  messages: Message[];
}

const GroundingSource: React.FC<{ chunk: GroundingChunk }> = ({ chunk }) => {
  if (chunk.web) {
    return (
      <a 
        href={chunk.web.uri} 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex items-center gap-2 p-2 bg-slate-800/50 rounded border border-slate-700 hover:bg-slate-700 transition-colors text-xs text-blue-300 mb-1 max-w-full truncate"
      >
        <Search size={12} />
        <span className="truncate">{chunk.web.title || "Web Source"}</span>
        <ExternalLink size={10} className="ml-auto flex-shrink-0" />
      </a>
    );
  }
  if (chunk.maps) {
    return (
      <a 
        href={chunk.maps.uri} 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex items-center gap-2 p-2 bg-slate-800/50 rounded border border-emerald-900/50 hover:bg-slate-800 transition-colors text-xs text-emerald-300 mb-1 max-w-full truncate"
      >
        <MapPin size={12} />
        <span className="truncate">{chunk.maps.title || "Map Location"}</span>
        <ExternalLink size={10} className="ml-auto flex-shrink-0" />
      </a>
    );
  }
  return null;
};

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60">
          <MapPin size={48} className="mb-4" />
          <p>Start exploring the world...</p>
        </div>
      )}
      
      {messages.map((msg) => (
        <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-blue-600' : 'bg-emerald-600'}`}>
            {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
          </div>
          
          <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-lg ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
            }`}>
              {msg.text ? (
                <ReactMarkdown 
                  className="prose prose-invert prose-sm max-w-none"
                  components={{
                    p: ({node, ...props}) => <p className="mb-1 last:mb-0" {...props} />,
                    a: ({node, ...props}) => <a className="text-blue-300 underline" target="_blank" rel="noopener noreferrer" {...props} />
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
              ) : (
                <span className="italic opacity-50">Thinking...</span>
              )}
            </div>

            {/* Grounding Sources */}
            {msg.groundingChunks && msg.groundingChunks.length > 0 && (
              <div className="mt-2 w-full max-w-xs">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 font-semibold">Sources</div>
                <div className="flex flex-col gap-1">
                  {msg.groundingChunks.map((chunk, idx) => (
                    <GroundingSource key={idx} chunk={chunk} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
};
