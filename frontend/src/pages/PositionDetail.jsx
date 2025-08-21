import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Card, Spinner, Alert, Badge } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './PositionDetail.css';

// Componente para tarjetas arrastrables
const DraggableCandidate = ({ candidate }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `candidate-${candidate.id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`candidate-card ${isDragging ? 'dragging' : ''}`}
    >
      <div className="candidate-info">
        <h6 className="candidate-name">{candidate.fullName}</h6>
        <small className="candidate-id">ID: {candidate.id}</small>
      </div>
      <div className="candidate-score">
        <Badge
          bg={
            candidate.averageScore >= 7 ? 'success' :
            candidate.averageScore >= 5 ? 'warning' :
            candidate.averageScore > 0 ? 'danger' : 'secondary'
          }
          className="score-badge"
        >
          {candidate.averageScore > 0 ? candidate.averageScore : 'N/A'}
        </Badge>
      </div>
    </div>
  );
};

// Componente para columnas donde se pueden soltar elementos
const DroppableColumn = ({ step, stepCandidates }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: step.name,
  });

  return (
    <div className="kanban-column">
      <div className="column-header">
        <h5 className="column-title">{step.name}</h5>
        <Badge bg="secondary" className="candidate-count">
          {stepCandidates.length}
        </Badge>
      </div>

      <div
        ref={setNodeRef}
        className={`column-content ${isOver ? 'dragging-over' : ''}`}
      >
        {stepCandidates.length > 0 ? (
          stepCandidates.map((candidate) => (
            <DraggableCandidate key={candidate.id} candidate={candidate} />
          ))
        ) : (
          <div className="empty-column">
            <p>Arrastra candidatos aquí</p>
          </div>
        )}
      </div>
    </div>
  );
};

const PositionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [positionName, setPositionName] = useState('');
  const [interviewFlow, setInterviewFlow] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPositionData = async () => {
      try {
        setLoading(true);

        // Fetch interview flow
        const interviewFlowResponse = await fetch(`http://localhost:3010/positions/${id}/interviewFlow`);
        if (!interviewFlowResponse.ok) {
          throw new Error('Error al cargar los datos de la posición');
        }
        const interviewFlowData = await interviewFlowResponse.json();
        console.log('Datos del flujo de entrevista:', interviewFlowData);

        // Fetch candidates
        const candidatesResponse = await fetch(`http://localhost:3010/positions/${id}/candidates`);
        if (!candidatesResponse.ok) {
          throw new Error('Error al cargar los candidatos');
        }
        const candidatesData = await candidatesResponse.json();
        console.log('Datos de candidatos:', candidatesData);

        // Set interview flow data
        if (interviewFlowData.interviewFlow) {
          setPositionName(interviewFlowData.interviewFlow.positionName);
          setInterviewFlow(interviewFlowData.interviewFlow.interviewFlow);
        } else {
          setPositionName(interviewFlowData.positionName);
          setInterviewFlow(interviewFlowData.interviewFlow);
        }

        // Set candidates data
        setCandidates(candidatesData || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPositionData();
    }
  }, [id]);

  // Configurar sensores para el drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Estado para el elemento que se está arrastrando
  const [activeCandidate, setActiveCandidate] = useState(null);

  // Function to get candidates for a specific interview step
  const getCandidatesForStep = (stepName) => {
    return candidates.filter(candidate => candidate.currentInterviewStep === stepName);
  };

  // Función para manejar el inicio del drag
  const handleDragStart = (event) => {
    const candidateId = parseInt(event.active.id.replace('candidate-', ''));
    const candidate = candidates.find(c => c.id === candidateId);
    setActiveCandidate(candidate);
  };

  // Función para manejar el final del drag
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveCandidate(null);

    if (!over) {
      return;
    }

    // Extraer información del candidato y destino
    const candidateId = parseInt(active.id.replace('candidate-', ''));
    const candidate = candidates.find(c => c.id === candidateId);

    if (!candidate) {
      console.error('Candidato no encontrado');
      return;
    }

    // Determinar la fase de destino
    const targetStepName = over.id;
    const targetStep = interviewFlow.interviewSteps.find(step => step.name === targetStepName);

    if (!targetStep) {
      console.error('Paso de entrevista no encontrado');
      return;
    }

    // Si es la misma fase, no hacer nada
    if (candidate.currentInterviewStep === targetStepName) {
      return;
    }

    try {
      // Actualizar en el backend
      const response = await fetch(`http://localhost:3010/candidates/${candidateId}/stage`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interview_step_id: targetStep.id
        }),
      });

      if (!response.ok) {
        throw new Error('Error al actualizar la fase del candidato');
      }

      console.log(`Candidato ${candidate.fullName} movido a ${targetStepName}`);

      // Actualizar estado local
      setCandidates(prevCandidates =>
        prevCandidates.map(c =>
          c.id === candidateId
            ? { ...c, currentInterviewStep: targetStepName }
            : c
        )
      );

    } catch (error) {
      console.error('Error al mover candidato:', error);
      alert('Error al mover el candidato. Por favor, inténtalo de nuevo.');
    }
  };

  const handleGoBack = () => {
    navigate('/positions');
  };

  return (
    <div className="position-detail-container">
      {/* Header fijo con navegación y título */}
      <div className="position-header">
        <Container>
          <div className="d-flex align-items-center py-3">
            <Button
              variant="light"
              onClick={handleGoBack}
              className="me-3 back-button"
              size="sm"
            >
              <ArrowLeft size={18} className="me-2" />
              Volver
            </Button>
            <div>
              <h1 className="position-title mb-1">
                {positionName || 'Posición no encontrada'}
              </h1>
              {interviewFlow?.description && (
                <p className="position-subtitle mb-0">{interviewFlow.description}</p>
              )}
            </div>
          </div>
        </Container>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Cargando flujo de entrevista...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Container className="mt-4">
          <Alert variant="danger" className="error-alert">
            <Alert.Heading>Error</Alert.Heading>
            <p>{error}</p>
            <Button variant="outline-danger" onClick={handleGoBack} size="sm">
              <ArrowLeft className="me-2" size={16} />
              Volver a Posiciones
            </Button>
          </Alert>
        </Container>
      )}

      {/* Kanban Board */}
      {!loading && !error && interviewFlow && interviewFlow.interviewSteps && interviewFlow.interviewSteps.length > 0 ? (
        <DndContext
          onDragEnd={handleDragEnd}
          onDragStart={handleDragStart}
          sensors={sensors}
          collisionDetection={closestCenter}
        >
          <div className="kanban-container">
            <div className="kanban-board">
              {interviewFlow.interviewSteps
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((step) => {
                  const stepCandidates = getCandidatesForStep(step.name);
                  return (
                    <DroppableColumn
                      key={step.id}
                      step={step}
                      stepCandidates={stepCandidates}
                    />
                  );
                })}
            </div>
          </div>
          <DragOverlay>
            {activeCandidate ? (
              <div className="candidate-card dragging-overlay">
                <div className="candidate-info">
                  <h6 className="candidate-name">{activeCandidate.fullName}</h6>
                  <small className="candidate-id">ID: {activeCandidate.id}</small>
                </div>
                <div className="candidate-score">
                  <Badge
                    bg={
                      activeCandidate.averageScore >= 7 ? 'success' :
                      activeCandidate.averageScore >= 5 ? 'warning' :
                      activeCandidate.averageScore > 0 ? 'danger' : 'secondary'
                    }
                    className="score-badge"
                  >
                    {activeCandidate.averageScore > 0 ? activeCandidate.averageScore : 'N/A'}
                  </Badge>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        !loading && !error && (
          <Container className="mt-4">
            <Alert variant="info" className="no-flow-alert">
              <Alert.Heading>Sin flujo de entrevista</Alert.Heading>
              <p>Esta posición no tiene un flujo de entrevista configurado.</p>
            </Alert>
          </Container>
        )
      )}
    </div>
  );
};

export default PositionDetail;
