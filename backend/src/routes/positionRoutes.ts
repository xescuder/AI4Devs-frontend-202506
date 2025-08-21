import express from 'express';
import { getCandidatesByPosition, getInterviewFlowByPosition, getPositionInterviewFlow } from '../presentation/controllers/positionController';


const router = express.Router();

router.get('/:id/candidates', getCandidatesByPosition);
router.get('/:id/interviewflow', getInterviewFlowByPosition);
// GET /positions/:id/interviewFlow
router.get('/:id/interviewFlow', getPositionInterviewFlow);

export default router;
