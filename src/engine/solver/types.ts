import type { CubeState } from '../cube';
import type { StageId } from '../stages';
import type { Step } from '../steps';

export interface StageResult {
  stage: StageId;
  steps: Step[];
  end: CubeState;
}
