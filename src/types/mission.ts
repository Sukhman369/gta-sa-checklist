export type ChapterId =
  | 'los-santos'
  | 'countryside'
  | 'san-fierro'
  | 'desert'
  | 'las-venturas'
  | 'return-to-los-santos';

export type MissionType = 'story' | 'cutscene' | 'asset' | 'heist' | 'school';

export interface Chapter {
  id: ChapterId;
  name: string;
  subtitle: string;
  accent: string;
}

export interface Mission {
  id: string;
  order: number;
  title: string;
  chapter: ChapterId;
  giver: string;
  type: MissionType;
  requiredForStory: boolean;
  requiredFor100: boolean;
  description: string;
}

export interface MissionsDataset {
  game: string;
  version: string;
  sources: string[];
  chapters: Chapter[];
  missions: Mission[];
}

export interface SideContentItem {
  id: string;
  title: string;
  description: string;
  total?: number;
}

export interface SideContentCategory {
  id: string;
  name: string;
  items: SideContentItem[];
}

export interface SideContentDataset {
  game: string;
  note: string;
  categories: SideContentCategory[];
  notRequiredFor100: string[];
}

export interface ChapterStats {
  chapter: Chapter;
  completed: number;
  total: number;
  percent: number;
  isCleared: boolean;
}

export type Milestone = 25 | 50 | 75 | 100 | null;

export interface MissionToggleResult {
  completed: boolean;
  mission: Mission;
  chapterCleared: boolean;
  chapterName: string;
  milestone: Milestone;
}

export interface StoredProgress {
  version: 1;
  completedMissions: string[];
  completedSideItems: string[];
  collectibleCounts: Record<string, number>;
  sfxEnabled: boolean;
  updatedAt: string;
}
