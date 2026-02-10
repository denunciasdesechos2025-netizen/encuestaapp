export type Sender = 'bot' | 'user';

export interface Option {
  value: string;
  label: string;
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  options?: Option[];
}

export enum SurveyStep {
  CONSENT = 'CONSENT',
  Q1_RESOLUTION = 'Q1_RESOLUTION',
  Q1_COMMENT = 'Q1_COMMENT',
  Q2_SATISFACTION = 'Q2_SATISFACTION',
  Q2_COMMENT = 'Q2_COMMENT',
  COMPLETED = 'COMPLETED',
  DECLINED = 'DECLINED',
}

export interface SurveyData {
  consent: boolean;
  solucion_caso: 1 | 2 | 3 | null;
  comentario_solucion: string | null;
  satisfaccion: 1 | 2 | 3 | null;
  comentario_satisfaccion: string | null;
  timestamp: string;
}

export const INITIAL_SURVEY_DATA: SurveyData = {
  consent: false,
  solucion_caso: null,
  comentario_solucion: null,
  satisfaccion: null,
  comentario_satisfaccion: null,
  timestamp: '',
};