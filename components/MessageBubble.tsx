import React from 'react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  onOptionSelect?: (value: string) => void;
  isLast?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onOptionSelect, isLast }) => {
  const isBot = message.sender === 'bot';
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <div className={`flex flex-col w-full ${isBot ? 'items-start' : 'items-end'} mb-2`}>
      <div 
        className={`
          relative max-w-[85%] sm:max-w-[65%] px-3 py-2 rounded-lg text-sm shadow-sm
          ${isBot ? 'bg-white rounded-tl-none' : 'bg-[#d9fdd3] rounded-tr-none'}
        `}
      >
        <div className="text-gray-800 whitespace-pre-wrap leading-relaxed">
          {message.text}
        </div>
        <div className="text-[10px] text-gray-500 text-right mt-1 flex justify-end items-center gap-1">
          {formatTime(message.timestamp)}
          {!isBot && (
             // Simple double check icon simulation
            <span className="text-[#53bdeb] font-bold text-[10px]">✓✓</span>
          )}
        </div>
      </div>

      {/* Render Options if available and it is a bot message */}
      {isBot && message.options && message.options.length > 0 && (
        <div className="flex flex-col gap-2 mt-2 w-full max-w-[85%] sm:max-w-[65%]">
           {message.options.map((opt) => (
             <button
               key={opt.value}
               onClick={() => isLast && onOptionSelect && onOptionSelect(opt.value)}
               disabled={!isLast}
               className={`
                 bg-white text-[#008069] font-medium py-2 px-4 rounded-lg shadow-sm text-center transition-colors
                 ${isLast ? 'hover:bg-gray-50 cursor-pointer' : 'opacity-60 cursor-default'}
               `}
             >
               {opt.label}
             </button>
           ))}
        </div>
      )}
    </div>
  );
};