import React from 'react';
import { ArrowLeft, MoreVertical, Phone, Video } from 'lucide-react';

export const ChatHeader: React.FC = () => {
  return (
    <div className="bg-[#008069] text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <ArrowLeft className="w-6 h-6 cursor-pointer" />
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden">
             {/* Placeholder Logo */}
             <span className="text-[#008069] font-bold text-xl">SS</span>
          </div>
          <div className="flex flex-col">
            <h1 className="font-semibold text-lg leading-tight">San Salvador Este</h1>
            <span className="text-xs text-white/80">Cuenta oficial de empresa</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Video className="w-5 h-5 cursor-pointer hidden sm:block" />
        <Phone className="w-5 h-5 cursor-pointer hidden sm:block" />
        <MoreVertical className="w-5 h-5 cursor-pointer" />
      </div>
    </div>
  );
};