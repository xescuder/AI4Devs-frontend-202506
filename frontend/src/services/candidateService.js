import axios from 'axios';

export const uploadCV = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await axios.post('http://localhost:3010/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data; // Devuelve la ruta del archivo y el tipo
    } catch (error) {
        throw new Error('Error al subir el archivo:', error.response.data);
    }
};

export const sendCandidateData = async (candidateData) => {
    try {
        const response = await axios.post('http://localhost:3010/candidates', candidateData);
        return response.data;
    } catch (error) {
        throw new Error('Error al enviar datos del candidato:', error.response.data);
    }
};

// Get interview flow for a position
export const getPositionInterviewFlow = async (positionId) => {
    try {
        const response = await axios.get(`http://localhost:3010/positions/${positionId}/interviewFlow`);
        return response.data;
    } catch (error) {
        throw new Error('Error al obtener el flujo de entrevistas:', error.response?.data || error.message);
    }
};

// Get candidates for a position
export const getPositionCandidates = async (positionId) => {
    try {
        const response = await axios.get(`http://localhost:3010/positions/${positionId}/candidates`);
        return response.data;
    } catch (error) {
        throw new Error('Error al obtener candidatos:', error.response?.data || error.message);
    }
};

// Update candidate stage
export const updateCandidateStage = async (candidateId, newInterviewStepId) => {
    try {
        const response = await axios.put(`http://localhost:3010/candidates/${candidateId}/stage`, {
            new_interview_step: newInterviewStepId
        });
        return response.data;
    } catch (error) {
        throw new Error('Error al actualizar la etapa del candidato:', error.response?.data || error.message);
    }
};
