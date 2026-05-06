import { getNestedValue } from "./getNestedValue";

export const buildPersonPayload = (
  inputData: Record<string, any>,
  mappings: {
    pipedriveKey: string;
    inputKey: string;
  }[],
): Record<string, any> => {
  const payload: Record<string, any> = {};

  for (const mapping of mappings) {
    const value = getNestedValue(inputData, mapping.inputKey);

    if (value !== undefined && value !== null) {
      payload[mapping.pipedriveKey] = value;
    }
  }

  return payload;
};
