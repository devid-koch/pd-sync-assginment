import axios, { AxiosError } from "axios";

import type { PipedrivePerson } from "./types/pipedrive";

import inputData from "./mappings/inputData.json";
import mappings from "./mappings/mappings.json";

import { getNestedValue } from "./utils/getNestedValue";

import { buildPersonPayload } from "./utils/buildPersonPayload";

import {
  createPerson,
  searchPersonByName,
  updatePerson,
} from "./services/pipedrive.service";

/**
 * Synchronizes person with Pipedrive
 */
const syncPdPerson = async (): Promise<PipedrivePerson> => {
  try {
    /**
     * Build payload dynamically
     */
    const personPayload = buildPersonPayload(inputData, mappings);

    /**
     * Find mapping for "name"
     */
    const nameMapping = mappings.find(
      (mapping) => mapping.pipedriveKey === "name",
    );

    /**
     * Edge Case:
     * Missing name mapping
     */
    if (!nameMapping) {
      throw new Error('Required mapping for "name" not found');
    }

    /**
     * Get person name
     */
    const personName = getNestedValue(inputData, nameMapping.inputKey);

    /**
     * Missing person name
     */
    if (!personName) {
      throw new Error("Person name missing in inputData");
    }

    console.log(`Searching person: ${personName}`);

    /**
     * Search existing person
     */
    const existingPersons = await searchPersonByName(personName);

    /**
     * Update if person exists
     */
    if (existingPersons.length > 0) {
      const existingPerson = existingPersons[0].item;

      console.log(`Updating existing person ID: ${existingPerson.id}`);

      return await updatePerson(existingPerson.id, personPayload);
    }

    /**
     * Create new person
     */
    console.log("No existing person found. Creating new person.");

    return await createPerson(personPayload);
  } catch (error) {
    /**
     * Handle Pipedrive API errors
     */
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<any>;

      /**
       * Request timeout
       */
      if (axiosError.code === "ECONNABORTED") {
        console.error("Request timeout while communicating with Pipedrive API");

        throw new Error("Pipedrive API request timed out");
      }

      /**
       * Network/DNS errors
       */
      if (
        axiosError.code === "ENOTFOUND" ||
        axiosError.code === "ECONNREFUSED"
      ) {
        console.error("Unable to connect to Pipedrive API");

        throw new Error("Network error while connecting to Pipedrive");
      }

      /**
       * Unauthorized API key
       */
      if (axiosError.response?.status === 401) {
        console.error("Invalid Pipedrive API credentials");

        throw new Error("Unauthorized: Invalid Pipedrive API key");
      }

      /**
       * Forbidden access
       */
      if (axiosError.response?.status === 403) {
        console.error("Access denied by Pipedrive API");

        throw new Error("Forbidden: Access denied by Pipedrive");
      }

      /**
       * Validation errors
       */
      if (axiosError.response?.status === 400) {
        console.error(
          "Invalid request sent to Pipedrive API",
          axiosError.response.data,
        );

        throw new Error("Bad request: Invalid Pipedrive payload");
      }

      /**
       * Rate limit exceeded
       */
      if (axiosError.response?.status === 429) {
        console.error("Pipedrive API rate limit exceeded");

        throw new Error("Rate limit exceeded. Please retry later.");
      }

      /**
       * Server errors
       */
      if (axiosError.response?.status && axiosError.response.status >= 500) {
        console.error("Pipedrive server error", axiosError.response.data);

        throw new Error("Pipedrive server error");
      }

      /**
       * Generic Axios fallback
       */
      console.error("Unexpected Axios error", axiosError.message);

      throw new Error(`Pipedrive API error: ${axiosError.message}`);
    }

    /**
     * Application validation errors
     */
    if (error instanceof Error) {
      console.error("Application Error:", error.message);

      throw error;
    }

    /**
     * Unknown unexpected errors
     */
    console.error("Unknown unexpected error occurred");

    throw new Error("Unexpected application error");
  }
};

/**
 * Execute sync
 */
(async () => {
  try {
    const pipedrivePerson = await syncPdPerson();

    console.log("Pipedrive synchronization successful");

    console.log(pipedrivePerson);
  } catch (error) {
    console.error("Failed to synchronize Pipedrive person");
  }
})();
