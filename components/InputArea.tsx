import React, { useState, useRef, useEffect } from 'react';
import { Send, Smile, Paperclip, Mic } from 'lucide-react';

interface InputAreaProps {
  onSendMessage: (text: string) => void;
  disabled: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, disabled }) => {
  const [inputText, setInputText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !disabled) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  // Keep focus on input after sending for better UX
  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled, inputText]);

  return (
    <div className="bg-[#f0f2f5] px-2 py-2 flex items-center gap-2 sticky bottom-0 z-10 w-full">
      <div className="flex gap-2 text-gray-500">
        <Smile className="w-6 h-6 cursor-pointer hover:text-gray-600 hidden sm:block" />
        <Paperclip className="w-6 h-6 cursor-pointer hover:text-gray-600" />
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={disabled ? "Conversación finalizada" : "Escribe un mensaje"}
          disabled={disabled}
          className="w-full py-2 px-4 rounded-lg border-none focus:outline-none focus:ring-1 focus:ring-white bg-white text-gray-800 placeholder-gray-400"
        />
        {inputText.trim() ? (
          <button 
            type="submit" 
            className="bg-[#008069] p-2 rounded-full text-white hover:bg-[#006c59] transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        ) : (
          <button 
            type="button"
            className="bg-[#008069] p-2 rounded-full text-white hover:bg-[#006c59] transition-colors"
          >
             <Mic className="w-5 h-5" />
          </button>
        )}
      </form>
    </div>
  );
};