import { ModelType } from './types';

export const DEFAULT_CENTER = { lat: 37.7749, lng: -122.4194 }; // San Francisco
export const DEFAULT_ZOOM = 13;

export const MODEL_CONFIGS = {
  [ModelType.Pro]: {
    label: 'Gemini 3 Pro (Reasoning)',
    description: 'Best for complex queries and reasoning',
    icon: 'brain'
  },
  [ModelType.FlashMaps]: {
    label: 'Gemini 2.5 Flash (Live Maps)',
    description: 'Real-time Google Maps & Search',
    icon: 'map'
  }
};
