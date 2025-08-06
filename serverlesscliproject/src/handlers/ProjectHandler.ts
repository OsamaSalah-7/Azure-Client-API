import { 
  createAzureProject, 
  deleteAzureProject, 
  listAzureProjects, 
  getAzureProjectDetails 
} from '../services/ProjectService';
import { publishSNSMessage } from '../services/snsService';
import dotenv from 'dotenv';

dotenv.config();

const SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN!;

const handleAction = async (action: string, payload: any) => {
  if (action === "create") {
    return await createAzureProject(payload);
  } else if (action === "list") {
    return await listAzureProjects();
  } else if (action === "get") {
    return await getAzureProjectDetails(payload.projectId);
  } else if (action === "delete") {
    return await deleteAzureProject(payload.projectId);
  } else {
    throw new Error(`Unsupported action: ${action}`);
  }
};

const publishMessage = async (status: string, action: string, data: any) => {
  const message = { status, action, ...data };
  console[status === "Success" ? "log" : "error"](message);
  await publishSNSMessage(SNS_TOPIC_ARN, message);
};

interface EventPayload {
  action: string;
  payload: Record<string, any>;
}

export const handler = async (event: EventPayload) => {
  const { action, payload } = event;

  try {
    const result = await handleAction(action, payload);
    await publishMessage("Success", action, { result });

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `${action} operation completed.`,
        result
      })
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message || error
      })
    };
  }
};