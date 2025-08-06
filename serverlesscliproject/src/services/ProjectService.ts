import axios from 'axios';
import { z } from 'zod';
import { getAzureApiToken } from './awsService';
import { AzureProjectCreateSchema } from '../schemas/ProjectSchemas';
import { sendDiscordNotification } from '../utils/discordNotifier';
import dotenv from 'dotenv';

dotenv.config();

const AZURE_ORG_URL = process.env.AZURE_ORG_URL!;
const AZURE_API_VERSION = process.env.AZURE_API_VERSION!;

export type CreateAzureProject = z.infer<typeof AzureProjectCreateSchema>;

const getAuthHeaders = async () => {
  const tokens = await getAzureApiToken();
  return {
    "Authorization": `Basic ${Buffer.from(`:${tokens["azure-api-token"]}`).toString('base64')}`,
    "Content-Type": "application/json",
  };
};

const makeAzureApiRequest = async (method: 'get' | 'post' | 'delete', url: string, data?: any) => {
  const headers = await getAuthHeaders();
  try {
    const response = await axios({
      method,
      url,
      headers,
      data,
    });
    return response.data;
  } catch (error: any) {
    if (error.response) {
      console.error("Azure API error response:", error.response.data); 
    }
    throw error;
  }
};


export const createAzureProject = async (projectData: CreateAzureProject) => {
  const validated = AzureProjectCreateSchema.safeParse(projectData);
  if (!validated.success) {
    throw new Error(`Validation error: ${JSON.stringify(validated.error.format())}`);
  }

  const requestBody = {
    name: validated.data.name,
    description: validated.data.description || "",
    capabilities: {
      versioncontrol: { sourceControlType: "Git" },
      processTemplate: { templateTypeId: "adcc42ab-9882-485e-a3ed-7678f01f66bc" },
    },
    visibility: validated.data.visibility || "private",
  };
  const discordMessage = `Create Project successful: *`;
  await sendDiscordNotification(discordMessage); // Send to Discord

  const response = await makeAzureApiRequest(
    'post',
    `${AZURE_ORG_URL}/_apis/projects?api-version=${AZURE_API_VERSION}`,
    requestBody
  );

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: "Project created successfully",
      data: response,
    }),
  };
};

export const listAzureProjects = async () => {
  const discordMessage = `List Projects successful`;
  await sendDiscordNotification(discordMessage); // Send to Discord

  const response = await makeAzureApiRequest(
    'get',
    `${AZURE_ORG_URL}/_apis/projects?api-version=${AZURE_API_VERSION}`
  );

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: "Projects listed successfully",
      data: response,
    }),
  };
};

export const getAzureProjectDetails = async (projectIdOrName: string) => {
  const discordMessage = `Get Project Details successful: `;
  await sendDiscordNotification(discordMessage); // Send to Discord
  return await makeAzureApiRequest(
    'get',
    `${AZURE_ORG_URL}/_apis/projects/${projectIdOrName}?api-version=${AZURE_API_VERSION}`
  );
};

export const deleteAzureProject = async (projectId: string) => {
  const discordMessage = `Delete Project successful: `;
  await sendDiscordNotification(discordMessage); // Send to Discord
  return await makeAzureApiRequest(
    'delete',
    `${AZURE_ORG_URL}/_apis/projects/${projectId}?api-version=${AZURE_API_VERSION}`
  );
};
