import api from './api';

export const improveIdea=async({title, description})=>{
  const payload = {
    title: (title ?? "").trim(),
    description: (description ?? "").trim(),
  };

  try {
    const response = await api.post(
      "/ai/improve-idea",
      payload,
      { timeout: 30000 }
    );
    return response.data;
  } catch (error) {
    if (error?.response?.status === 500) {
      const response = await api.post(
        "/ai/improve-idea",
        payload,
        { timeout: 30000 }
      );
      return response.data;
    }
    throw error;
  }
};

export const planFromIdea = async (ideaId) => {
  const response = await api.post(
    `/ai/ideas/${ideaId}/plan`,
    {},
    { timeout: 30000 }
  );
  return response.data;
};

export const planFromProject = async (projectId) => {
  const response = await api.post(
    `/ai/projects/${projectId}/plan`,
    {},
    { timeout: 30000 }
  );
  return response.data;
};

export const aiErrorMessage=(error) => {
    if(error?.message && !error.response){
        return error.message;
    }

    if(error.code==="ECONNABORTED"){
        return "AI took too long to respond. Please try again.";
    }

    if(!error.response){
        return "The AI service is unavailable. Please try again shortly.";
    }

    if(error.response.status===401 || error.response.status===403){
        return "Your session could not be authenticated. Please sign in again.";
    }

    if(error.response.status===429){
        return "The AI service is busy right now. Please try again shortly.";
    }

    if(error.response.status===500){
        return "The AI provider encountered an internal error. Please try again.";
    }

    if(error.response.status===502 || error.response.status===503 || error.response.status===504){
        return "The AI service is temporarily unavailable. Please try again shortly.";
    }

    return error.response.data?.message || "Unable to complete the AI request.";
};