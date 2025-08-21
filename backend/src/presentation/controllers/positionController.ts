import { Request, Response } from 'express';
import { getCandidatesByPositionService, getInterviewFlowByPositionService } from '../../application/services/positionService';

export const getCandidatesByPosition = async (req: Request, res: Response) => {
    try {
        const positionId = parseInt(req.params.id);
        const candidates = await getCandidatesByPositionService(positionId);
        res.status(200).json(candidates);
    } catch (error) {
        if (error instanceof Error) {
            res.status(500).json({ message: 'Error retrieving candidates', error: error.message });
        } else {
            res.status(500).json({ message: 'Error retrieving candidates', error: String(error) });
        }
    }
};

export const getInterviewFlowByPosition = async (req: Request, res: Response) => {
    try {
        const positionId = parseInt(req.params.id);
        const interviewFlow = await getInterviewFlowByPositionService(positionId);
        res.status(200).json({ interviewFlow });
    } catch (error) {
        if (error instanceof Error) {
            res.status(404).json({ message: 'Position not found', error: error.message });
        } else {
            res.status(500).json({ message: 'Server error', error: String(error) });
        }
    }
};

export const getPositionInterviewFlow = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const positionId = parseInt(id);

        if (isNaN(positionId)) {
            return res.status(400).json({ error: 'ID de posición inválido' });
        }

        // Datos mock en el formato exacto que espera el frontend
        const mockResponse = {
            positionName: "Senior backend engineer",
            interviewFlow: {
                id: 1,
                description: "Standard development interview process",
                interviewSteps: [
                    {
                        id: 1,
                        interviewFlowId: 1,
                        interviewTypeId: 1,
                        name: "Initial Screening",
                        orderIndex: 1
                    },
                    {
                        id: 2,
                        interviewFlowId: 1,
                        interviewTypeId: 2,
                        name: "Technical Interview",
                        orderIndex: 2
                    },
                    {
                        id: 3,
                        interviewFlowId: 1,
                        interviewTypeId: 3,
                        name: "Manager Interview",
                        orderIndex: 3
                    }
                ]
            }
        };

        // Enviar directamente la respuesta sin envolverla en otro objeto
        res.json(mockResponse);

    } catch (error) {
        console.error('Error al obtener el flujo de entrevista:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};
