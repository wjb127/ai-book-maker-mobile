export interface Chapter {
  id: string;
  title: string;
  content: string;
  order: number;
  customPrompt?: string;
}

export interface Book {
  id: string;
  title: string;
  topic: string;
  chapters: Chapter[];
  createdAt: Date;
  updatedAt: Date;
  userId?: string;
}