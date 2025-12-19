
export enum TreeMorphState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface Wish {
  id: string;
  text: string;
  position: [number, number, number];
  timestamp: number;
}

export interface ParticleData {
  id: number;
  scatterPosition: [number, number, number];
  treePosition: [number, number, number];
  color: string;
  size: number;
}
