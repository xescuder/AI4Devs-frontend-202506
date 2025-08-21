import React, { useState } from 'react';
import { Card, Badge, Dropdown, Alert } from 'react-bootstrap';
import { updateCandidateStage } from '../services/candidateService';

const CandidateCard = ({ candidate, interviewSteps, onCandidateUpdate }) => {
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState(null);

    const handleStageChange = async (newStepId) => {
        if (newStepId === candidate.currentInterviewStep?.id) return;

        setIsUpdating(true);
        setError(null);

        try {
            await updateCandidateStage(candidate.id, newStepId);
            onCandidateUpdate();
        } catch (err) {
            setError('Error al actualizar la etapa del candidato');
            console.error('Error updating candidate stage:', err);
        } finally {
            setIsUpdating(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 8) return 'success';
        if (score >= 6) return 'warning';
        return 'danger';
    };

    return (
        <Card className="mb-3 shadow-sm">
            <Card.Body>
                <Card.Title className="h6">{candidate.fullName}</Card.Title>

                {candidate.averageScore !== null && (
                    <div className="mb-2">
                        <Badge bg={getScoreColor(candidate.averageScore)}>
                            Puntuación: {candidate.averageScore.toFixed(1)}
                        </Badge>
                    </div>
                )}

                <div className="mb-2">
                    <small className="text-muted">
                        Etapa actual: {candidate.currentInterviewStep?.name || 'Sin asignar'}
                    </small>
                </div>

                {error && (
                    <Alert variant="danger" className="py-2 mb-2">
                        <small>{error}</small>
                    </Alert>
                )}

                <Dropdown>
                    <Dropdown.Toggle
                        variant="outline-primary"
                        size="sm"
                        disabled={isUpdating}
                        className="w-100"
                    >
                        {isUpdating ? 'Actualizando...' : 'Cambiar etapa'}
                    </Dropdown.Toggle>

                    <Dropdown.Menu>
                        {interviewSteps.map((step) => (
                            <Dropdown.Item
                                key={step.id}
                                onClick={() => handleStageChange(step.id)}
                                active={step.id === candidate.currentInterviewStep?.id}
                            >
                                {step.name}
                            </Dropdown.Item>
                        ))}
                    </Dropdown.Menu>
                </Dropdown>
            </Card.Body>
        </Card>
    );
};

export default CandidateCard;
