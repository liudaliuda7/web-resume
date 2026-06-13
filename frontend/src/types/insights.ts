export interface SkillNode {
  id: string;
  name: string;
  category: string;
  proficiency?: string;
}

export interface SkillEdge {
  source: string;
  target: string;
  strength: number;
}

export interface SkillNetworkData {
  nodes: SkillNode[];
  edges: SkillEdge[];
}

export interface PathPosition {
  title: string;
  level: string;
}

export interface CareerTransition {
  title: string;
  level: string;
  frequency: number;
  avgYears: number;
}

export interface CareerPathData {
  positions: PathPosition[];
}

export interface MissingSkill {
  name: string;
  category: string | null;
  frequency: number;
}

export interface SkillGapData {
  targetPosition: string;
  missingSkills: MissingSkill[];
  existingRelevantSkills: string[];
}

export interface MetricResult {
  userValue: number;
  percentile: number;
  median: number;
}

export interface PeerComparisonData {
  peerGroup: {
    industry: string | null;
    sampleSize: number;
  };
  metrics: {
    skillCount: MetricResult;
    skillBreadth: MetricResult;
    certificationCount: MetricResult;
  };
}

export interface GraphStatus {
  optedIn: boolean;
  publicContributed: boolean;
  syncStatus: 'disabled' | 'pending' | 'syncing' | 'synced' | 'error';
  lastSyncAt: string | null;
  nodeCount: number;
}
