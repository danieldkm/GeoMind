export enum ModelType {
  Pro = 'gemini-3-pro-preview',
  FlashMaps = 'gemini-2.5-flash'
}

export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
  maps?: {
    uri?: string;
    title?: string;
    placeAnswerSources?: {
        reviewSnippets?: {
            content?: string;
        }[]
    }[]
  };
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: number;
  isThinking?: boolean;
  groundingChunks?: GroundingChunk[];
}

export interface UserLocation {
  lat: number;
  lng: number;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  modelType: ModelType;
}
