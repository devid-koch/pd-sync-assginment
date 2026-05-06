import axios from "axios";

import { env } from "../config/env";

const pipedriveApi = axios.create({
  baseURL: `https://${env.companyDomain}.pipedrive.com/api/v1`,
  params: {
    api_token: env.apiKey,
  },
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

/**
 * Search person by exact name
 */
export const searchPersonByName = async (personName: string) => {
  const response = await pipedriveApi.get("/persons/search", {
    params: {
      term: personName,
      fields: "name",
      exact_match: true,
    },
  });

  return response.data?.data?.items || [];
};

/**
 * Create new person
 */
export const createPerson = async (payload: Record<string, any>) => {
  const response = await pipedriveApi.post("/persons", payload);

  return response.data.data;
};

/**
 * Update existing person
 */
export const updatePerson = async (
  personId: number,
  payload: Record<string, any>,
) => {
  const response = await pipedriveApi.put(`/persons/${personId}`, payload);

  return response.data.data;
};
