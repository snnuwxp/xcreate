export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
}

export interface Star {
  x: number;
  y: number;
  z: number; // Depth
  pz: number; // Previous Z for trail calculation
  color: string;
  size: number;
}
