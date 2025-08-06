// import axios from 'axios';
// import { z } from 'zod';
// import { getAzureApiToken } from './awsService';
// import { AzureWorkItemGetSchema, AzureWorkItemCreateSchema } from '../schemas/WorkItemSchemas';
// //import { publishSNSMessage } from './snsService';
// import { sendDiscordNotification } from '../utils/discordNotifier';  
// import dotenv from 'dotenv';

// dotenv.config();

// const { AZURE_ORG_URL, AZURE_PROJECT, AZURE_API_VERSION, SNS_TOPIC_ARN } = process.env;

// if (!AZURE_ORG_URL || !AZURE_PROJECT || !AZURE_API_VERSION || !SNS_TOPIC_ARN) {
//     throw new Error("Missing required environment variables.");
// }

// const createEndpoint = (path: string) => `${AZURE_ORG_URL}/${AZURE_PROJECT}/_apis${path}?api-version=${AZURE_API_VERSION}`;

// const getAuthHeaders = async () => {
//     const tokens = await getAzureApiToken();
//     return {
//         "Authorization": `Basic ${Buffer.from(`:${tokens["azure-api-token"]}`).toString('base64')}`,
//         "Content-Type": "application/json",
//     };
// };

// // const handleSNSMessage = async (action: string, status: string, details: Record<string, any>) => {
// //   //  await publishSNSMessage(SNS_TOPIC_ARN!, { action, status, ...details, timestamp: new Date().toISOString() });
// // };

// export const getAzureWorkItem = async (endpoint: string): Promise<z.infer<typeof AzureWorkItemGetSchema>> => {
//     try {
//         const response = await axios.get(endpoint, { headers: await getAuthHeaders() });
//         const parsed = AzureWorkItemGetSchema.safeParse(response.data);

//         if (!parsed.success) {
//             throw new Error("Invalid response from Azure API.");
//         }

//        // await handleSNSMessage("get", "success", { workItemId: parsed.data.id });
//         const discordMessage = `Get Work Item successful: **${parsed.data.id}**`;
//         await sendDiscordNotification(discordMessage);  // Send to Discord
//         return parsed.data;
//     } catch (error: any) {
//        // await handleSNSMessage("get", "failed", { error: error.message });
//         throw new Error(`Failed to fetch data from Azure API: ${error.message}`);
//     }
// };

// export const createAzureWorkItem = async (data: z.infer<typeof AzureWorkItemCreateSchema>) => {
//     const validated = AzureWorkItemCreateSchema.safeParse(data);

//     if (!validated.success) {
//         throw new Error("Invalid request data.");
//     }

//     const { title, description, workItemType } = validated.data;
//     const endpoint = createEndpoint(`/wit/workitems/$${workItemType}`);
//     const requestBody = [
//         { op: "add", path: "/fields/System.Title", value: title },
//         { op: "add", path: "/fields/System.Description", value: description || "No description provided" },
//     ];

//     try {
//         const response = await axios.post(endpoint, requestBody, {
//             headers: { ...(await getAuthHeaders()), "Content-Type": "application/json-patch+json" },
//         });

//        // await handleSNSMessage("create", "success", { workItemId: response.data.id, title, description });
        
//           const discordMessage = `New Work Item Created: **${title}**`;
//           await sendDiscordNotification(discordMessage);  // Send to Discord
//         return response.data;
//     } catch (error: any) {
//         console.error("Failed URL:", endpoint);  
//         console.error("Request body:", requestBody); 
//         console.error("Error Response:", error.response?.data); 
    
//         //await handleSNSMessage("create", "failed", { error: error.message });
//         throw new Error(`Failed to create work item in Azure: ${error.message}`);
//     }
    
// };

// export const updateAzureWorkItem = async (id: number, updates: { title?: string; description?: string }) => {
//     const endpoint = createEndpoint(`/wit/workitems/${id}`);
//     const requestBody = Object.entries(updates).map(([key, value]) => ({
//         op: "add",
//         path: `/fields/System.${key.charAt(0).toUpperCase() + key.slice(1)}`,
//         value,
//     }));

//     if (requestBody.length === 0) {
//         throw new Error("No valid update fields provided.");
//     }

//     try {
//         const response = await axios.patch(endpoint, requestBody, {
//             headers: { ...(await getAuthHeaders()), "Content-Type": "application/json-patch+json" },
//         });

//        // await handleSNSMessage("update", "success", { workItemId: id, updates });
         
//          const discordMessage = `The workeitem that was updated: **${id}**`;
//          await sendDiscordNotification(discordMessage);  // Send to Discord
//         return response.data;
//     } catch (error: any) {
//        // await handleSNSMessage("update", "failed", { workItemId: id, error: error.message });
//         throw new Error(`Failed to update work item: ${error.message}`);
//     }
// };

// export const listAzureWorkItems = async (ids: number[]) => {
//     if (!Array.isArray(ids) || ids.length === 0) {
//         throw new Error("You must provide an array of work item IDs.");
//     }

//     const endpoint = createEndpoint(`/wit/workitems?ids=${ids.join(",")}`);

//     try {
//         const response = await axios.get(endpoint, { headers: await getAuthHeaders() });

//        // await handleSNSMessage("list", "success", { count: ids.length });
//         const discordMessage = `List oparation successful`;
//          await sendDiscordNotification(discordMessage);  // Send to Discord
//         return response.data.value;
//     } catch (error: any) {
//         //await handleSNSMessage("list", "failed", { error: error.message });
//         throw new Error(`Failed to list work items: ${error.message}`);
//     }
// };

// export const deleteAzureWorkItem = async (id: number) => {
//     const endpoint = createEndpoint(`/wit/workitems/${id}`);

//     try {
//         const response = await axios.delete(endpoint, { headers: await getAuthHeaders() });

//         //await handleSNSMessage("delete", "success", { workItemId: id });
//         const discordMessage = `The workeitem that was deleted: **${id}**`;
//          await sendDiscordNotification(discordMessage);  // Send to Discord
//         return response.data;
//     } catch (error: any) {
//        // await handleSNSMessage("delete", "failed", { workItemId: id, error: error.message });
//         throw new Error(`Failed to delete Work Item ${id}: ${error.message}`);
//     }
// };

import axios from 'axios';
import { z } from 'zod';
import { getAzureApiToken } from './awsService';
import { AzureWorkItemGetSchema, AzureWorkItemCreateSchema } from '../schemas/WorkItemSchemas';
//import { publishSNSMessage } from './snsService';
import dotenv from 'dotenv';

dotenv.config();

const AZURE_ORG_URL = process.env.AZURE_ORG_URL!;
const AZURE_PROJECT = process.env.AZURE_PROJECT!;
const AZURE_API_VERSION = process.env.AZURE_API_VERSION!;

export type GetAzureWorkItem = z.infer<typeof AzureWorkItemGetSchema>;
export type CreateAzureWorkItem = z.infer<typeof AzureWorkItemCreateSchema>;


export const getAzureWorkItem = async (id: number): Promise<GetAzureWorkItem> => {
    try {
        const tokens = await getAzureApiToken();
        const endpoint = `${AZURE_ORG_URL}/_apis/wit/workitems/${id}?api-version=${AZURE_API_VERSION}`;

        console.log("Fetching Work Item from:", endpoint); // <--- Add this for debug

        const response = await axios.get(endpoint, {
            headers: {
                "Authorization": `Basic ${Buffer.from(`:${tokens["Azure-API-token"]}`).toString('base64')}`,
                "Content-Type": "application/json"
            },
        });

        const parsed = AzureWorkItemGetSchema.safeParse(response.data);
        if (!parsed.success) {
            console.error("Validation error:", parsed.error.format());
            throw new Error("Invalid response from Azure API.");
        }

        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "get",
        //     status: "success",
        //     workItemId: parsed.data.id,
        //     timestamp: new Date().toISOString()
        // });

        return parsed.data;

    } catch (error: any) {
        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "get",
        //     status: "failed",
        //     error: error.message,
        //     timestamp: new Date().toISOString()
        // });
        throw new Error(`Failed to fetch work item: ${error}`);
    }
};

export const createAzureWorkItem = async ({
    title,
    description,
    workItemType,
}: z.infer<typeof AzureWorkItemCreateSchema>): Promise<CreateAzureWorkItem> => {
    const validated = AzureWorkItemCreateSchema.safeParse({ title, description, workItemType });

    if (!validated.success) {
        console.error("Validation error:", validated.error.format());
        throw new Error("Invalid request data.");
    }

    try {
        const tokens = await getAzureApiToken();
        const endpoint = `${AZURE_ORG_URL}/${AZURE_PROJECT}/_apis/wit/workitems/$${workItemType}?api-version=${AZURE_API_VERSION}`;

        const requestBody = [
            { op: "add",
             path: "/fields/System.Title",
              value: title 
            },
            { op: "add",
             path: "/fields/System.Description",
              value: description || "No description provided" 
            },
        ];

        const response = await axios.post(endpoint, requestBody, {
            headers: {
                "Authorization": `Basic ${Buffer.from(`:${tokens["azure-api-token"]}`).toString('base64')}`,
                "Content-Type": "application/json-patch+json",
            },
        });

        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "create",
        //     status: "success",
        //     workItemId: response.data.id,
        //     title,
        //     description,
        //     timestamp: new Date().toISOString()
        // });

        return response.data;
    } catch (error: any) {
        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "create",
        //     status: "failed",
        //     error: error.message,
        //     timestamp: new Date().toISOString()
        // });
        throw new Error(`Failed to create work item in Azure: ${error}`);
    }
};

export const updateAzureWorkItem = async (id: number, updates: { title?: string; description?: string }) => {
    const tokens = await getAzureApiToken();
    const endpoint = `${AZURE_ORG_URL}/${AZURE_PROJECT}/_apis/wit/workitems/${id}?api-version=${AZURE_API_VERSION}`;
    const requestBody = [];

    if (updates.title) {
        requestBody.push({ op: "add", path: "/fields/System.Title", value: updates.title });
    }
    if (updates.description) {
        requestBody.push({ op: "add", path: "/fields/System.Description", value: updates.description });
    }
    if (requestBody.length === 0) {
        throw new Error("No valid update fields provided.");
    }

    try {
        const response = await axios.patch(endpoint, requestBody, {
            headers: {
                "Authorization": `Basic ${Buffer.from(`:${tokens["azure-api-token"]}`).toString('base64')}`,
                "Content-Type": "application/json-patch+json",
            },
        });

        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "update",
        //     status: "success",
        //     workItemId: id,
        //     updates,
        //     timestamp: new Date().toISOString()
        // });

        return response.data;
    } catch (error: any) {
        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "update",
        //     status: "failed",
        //     workItemId: id,
        //     error: error.message,
        //     timestamp: new Date().toISOString()
        // });
        throw new Error(`Failed to update work item: ${error}`);
    }
};

export const listAzureWorkItems = async (ids: number[]) => {
    if (!Array.isArray(ids) || ids.length === 0) {
        throw new Error("You must provide an array of work item IDs.");
    }

    const tokens = await getAzureApiToken();
    const endpoint = `${AZURE_ORG_URL}/${AZURE_PROJECT}/_apis/wit/workitems?ids=${ids.join(",")}&api-version=${AZURE_API_VERSION}`;

    try {
        const response = await axios.get(endpoint, {
            headers: {
                "Authorization": `Basic ${Buffer.from(`:${tokens["azure-api-token"]}`).toString('base64')}`,
                "Content-Type": "application/json",
            },
        });

        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "list",
        //     status: "success",
        //     count: ids.length,
        //     timestamp: new Date().toISOString()
        // });

        return response.data.value;
    } catch (error: any) {
        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "list",
        //     status: "failed",
        //     error: error.message,
        //     timestamp: new Date().toISOString()
        // });
        throw new Error(`Failed to list work items: ${error}`);
    }
};

export const deleteAzureWorkItem = async (id: number) => {
    const tokens = await getAzureApiToken();
    const endpoint = `${AZURE_ORG_URL}/${AZURE_PROJECT}/_apis/wit/workitems/${id}?api-version=${AZURE_API_VERSION}`;

    console.log("Deleting Work Item at:", endpoint);

    try {
        const response = await axios.delete(endpoint, {
            headers: {
                "Authorization": `Basic ${Buffer.from(`:${tokens["azure-api-token"]}`).toString('base64')}`,
                "Content-Type": "application/json",
            },
        });

        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "delete",
        //     status: "success",
        //     workItemId: id,
        //     timestamp: new Date().toISOString()
        // });

        console.log(`Successfully deleted Work Item ${id}`);
        return response.data;
    } catch (error: any) {
        // await publishSNSMessage(process.env.SNS_TOPIC_ARN!, {
        //     action: "delete",
        //     status: "failed",
        //     workItemId: id,
        //     error: error.message,
        //     timestamp: new Date().toISOString()
        // });

        console.error("Error deleting Azure Work Item:", error.response?.data || error.message);
        throw new Error(`Failed to delete Work Item ${id}: ${error}`);
    }
};