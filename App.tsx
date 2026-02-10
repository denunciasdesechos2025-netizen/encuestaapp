import React, { useState, useEffect, useRef } from 'react';
import { ChatHeader } from './components/ChatHeader';
import { MessageBubble } from './components/MessageBubble';
import { InputArea } from './components/InputArea';
import { Message, SurveyStep, SurveyData, INITIAL_SURVEY_DATA, Option } from './types';

// Bot Scripts
const SCRIPTS = {
  GREETING: "Hola, le saluda la Alcaldía de San Salvador Este. Queremos conocer su experiencia con el área de denuncias. Son 2 preguntas y toma menos de 1 minuto. ¿Nos apoya? Responda: 1. Sí  2. No",
  GOODBYE_DECLINE: "Gracias por su tiempo. ¡Que tenga un buen día!",
  Q1: "¿Se le dio solución a su caso? Responda con el número:",
  Q1_COMMENT: "Lamentamos lo ocurrido. ¿Podría contarnos brevemente qué mejorar? (Opcional)",
  Q2: "¿Qué tan satisfecho/a se sintió con la atención recibida? Responda con el número:",
  Q2_COMMENT: "Gracias por contarnos. ¿Qué podríamos mejorar? (Opcional)",
  CLOSING_POSITIVE: "¡Gracias por sus respuestas! Su opinión nos ayuda a mejorar el servicio en San Salvador Este. Que tenga un excelente día.",
  CLOSING_FEEDBACK: "Agradecemos su sinceridad. Usaremos sus comentarios para mejorar. ¡Gracias por su tiempo!",
  INVALID_INPUT: "Para continuar, responda escribiendo el número de su opción (1, 2 o 3).",
};

// Options Definitions
const OPTIONS = {
  CONSENT: [
    { value: '1', label: '1. Sí' },
    { value: '2', label: '2. No' }
  ],
  Q1: [
    { value: '1', label: '1. Sí' },
    { value: '2', label: '2. No' },
    { value: '3', label: '3. Podrían mejorar' }
  ],
  Q2: [
    { value: '1', label: '1. ¡Excelente!' },
    { value: '2', label: '2. ¡Muy bueno!' },
    { value: '3', label: '3. Podrían mejorar' }
  ]
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [step, setStep] = useState<SurveyStep>(SurveyStep.CONSENT);
  const [surveyData, setSurveyData] = useState<SurveyData>(INITIAL_SURVEY_DATA);
  const [isTyping, setIsTyping] = useState(false);
  
  // Ref for auto-scrolling
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Initial Greeting
  useEffect(() => {
    // Add a small delay for the first message to look natural
    setTimeout(() => {
        addBotMessage(SCRIPTS.GREETING, OPTIONS.CONSENT);
    }, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addBotMessage = (text: string, options?: Option[]) => {
    setIsTyping(true);
    // Simulate typing delay based on message length
    const delay = Math.min(1000, Math.max(500, text.length * 20)); 
    
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text,
        sender: 'bot',
        timestamp: new Date(),
        options
      }]);
      setIsTyping(false);
    }, delay);
  };

  const addUserMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    }]);
  };

  const sendToWhatsApp = (data: SurveyData) => {
    const phoneNumber = "50370901299";
    
    const mapSolucion = (val: number | null) => {
       if (val === 1) return "Sí";
       if (val === 2) return "No";
       if (val === 3) return "Podrían mejorar";
       return "N/A";
    };
    
    const mapSatisfaccion = (val: number | null) => {
       if (val === 1) return "Excelente";
       if (val === 2) return "Muy bueno";
       if (val === 3) return "Podrían mejorar";
       return "N/A";
    };

    const message = `*Nueva Encuesta Completada - San Salvador Este*
📅 Fecha: ${new Date().toLocaleString()}

1️⃣ *¿Solución al caso?:* ${mapSolucion(data.solucion_caso)}
💬 *Comentario:* ${data.comentario_solucion || "N/A"}

2️⃣ *Satisfacción:* ${mapSatisfaccion(data.satisfaccion)}
💬 *Comentario:* ${data.comentario_satisfaccion || "N/A"}`;

    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    window.open(url, '_blank');
  };

  const finishSurvey = (aborted: boolean = false) => {
    setSurveyData(prev => {
        const finalData = { ...prev, timestamp: new Date().toISOString() };
        console.log("SURVEY COMPLETED - INTERNAL RECORD:", finalData);
        return finalData;
    });
    
    // Logic to determine closing message
    if (aborted) {
        setStep(SurveyStep.DECLINED);
        addBotMessage(SCRIPTS.GOODBYE_DECLINE);
    } else {
        setStep(SurveyStep.COMPLETED);
    }
  };

  // Helper to normalize input for basic matching
  const normalize = (text: string) => text.toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const parseOption = (text: string, maxOptions: number = 3): number | null => {
    const norm = normalize(text);
    
    // Check for direct numbers
    const num = parseInt(norm);
    if (!isNaN(num) && num >= 1 && num <= maxOptions) return num;

    // Mapping text to numbers
    if (norm === 'si' || norm === 'excelente') return 1;
    if (norm === 'no' || norm === 'muy bueno') return 2;
    if (norm.includes('mejorar') || norm.includes('podria')) return 3;

    return null;
  };

  const handleSendMessage = (text: string) => {
    addUserMessage(text);
    
    // Global stop words check
    const normText = normalize(text);
    if (['alto', 'stop', 'no gracias', 'salir'].includes(normText)) {
      finishSurvey(true);
      return;
    }

    processSurveyFlow(text);
  };

  const processSurveyFlow = (text: string) => {
    switch (step) {
      case SurveyStep.CONSENT:
        const consentOption = parseOption(text, 2);
        if (consentOption === 1) {
          setSurveyData(prev => ({ ...prev, consent: true }));
          setStep(SurveyStep.Q1_RESOLUTION);
          addBotMessage(SCRIPTS.Q1, OPTIONS.Q1);
        } else if (consentOption === 2) {
          setSurveyData(prev => ({ ...prev, consent: false }));
          finishSurvey(true);
        } else {
          addBotMessage(SCRIPTS.INVALID_INPUT, OPTIONS.CONSENT);
        }
        break;

      case SurveyStep.Q1_RESOLUTION:
        const q1Option = parseOption(text, 3);
        if (q1Option) {
          setSurveyData(prev => ({ ...prev, solucion_caso: q1Option as 1|2|3 }));
          
          if (q1Option === 1) {
            // Case solved, go to Q2
            setStep(SurveyStep.Q2_SATISFACTION);
            addBotMessage(SCRIPTS.Q2, OPTIONS.Q2);
          } else {
            // Case not solved or needs improvement
            setStep(SurveyStep.Q1_COMMENT);
            addBotMessage(SCRIPTS.Q1_COMMENT);
          }
        } else {
          addBotMessage(SCRIPTS.INVALID_INPUT, OPTIONS.Q1);
        }
        break;

      case SurveyStep.Q1_COMMENT:
        setSurveyData(prev => ({ ...prev, comentario_solucion: text }));
        setStep(SurveyStep.Q2_SATISFACTION);
        addBotMessage(SCRIPTS.Q2, OPTIONS.Q2);
        break;

      case SurveyStep.Q2_SATISFACTION:
        const q2Option = parseOption(text, 3);
        if (q2Option) {
            setSurveyData(prev => ({ ...prev, satisfaccion: q2Option as 1|2|3 }));

            if (q2Option === 3) {
                // Needs improvement
                setStep(SurveyStep.Q2_COMMENT);
                addBotMessage(SCRIPTS.Q2_COMMENT);
            } else {
                // Good result, finish
                completeSurvey(q2Option as 1|2|3);
            }
        } else {
            addBotMessage(SCRIPTS.INVALID_INPUT, OPTIONS.Q2);
        }
        break;

      case SurveyStep.Q2_COMMENT:
        const finalDataWithComment = { 
            ...surveyData, 
            comentario_satisfaccion: text, 
            timestamp: new Date().toISOString() 
        };
        
        setSurveyData(finalDataWithComment);
        console.log("SURVEY COMPLETED - INTERNAL RECORD:", finalDataWithComment);
        
        setStep(SurveyStep.COMPLETED);
        addBotMessage(SCRIPTS.CLOSING_FEEDBACK);
        
        setTimeout(() => sendToWhatsApp(finalDataWithComment), 2000);
        break;

      default:
        break;
    }
  };

  const completeSurvey = (lastQ2Answer: 1 | 2 | 3) => {
      // Determine final message based on accumulated state plus the current answer
      
      const q1Negative = surveyData.solucion_caso === 2 || surveyData.solucion_caso === 3;
      const q2Negative = lastQ2Answer === 3;

      setStep(SurveyStep.COMPLETED);
      
      const finalData = { 
          ...surveyData, 
          satisfaccion: lastQ2Answer,
          timestamp: new Date().toISOString() 
      };

      setSurveyData(finalData);
      console.log("SURVEY COMPLETED - INTERNAL RECORD:", finalData);

      if (q1Negative || q2Negative) {
          addBotMessage(SCRIPTS.CLOSING_FEEDBACK);
      } else {
          addBotMessage(SCRIPTS.CLOSING_POSITIVE);
      }
      
      setTimeout(() => sendToWhatsApp(finalData), 2000);
  };

  const isSurveyActive = ![SurveyStep.COMPLETED, SurveyStep.DECLINED].includes(step);

  return (
    <div className="flex justify-center bg-gray-100 min-h-screen">
      {/* Mobile container simulation */}
      <div className="w-full max-w-md bg-[#e5ddd5] flex flex-col h-[100dvh] shadow-xl relative overflow-hidden">
        
        {/* Chat Background Pattern Overlay */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" 
             style={{ 
               backgroundImage: `url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")`,
               backgroundSize: '400px'
             }} 
        />

        <ChatHeader />
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 z-0">
          {messages.map((msg, index) => (
            <MessageBubble 
                key={msg.id} 
                message={msg} 
                onOptionSelect={handleSendMessage}
                isLast={index === messages.length - 1}
            />
          ))}
          {isTyping && (
             <div className="flex w-full justify-start mb-2">
                <div className="bg-white px-4 py-3 rounded-lg rounded-tl-none shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <InputArea onSendMessage={handleSendMessage} disabled={!isSurveyActive} />
      </div>
    </div>
  );
};

export default App;