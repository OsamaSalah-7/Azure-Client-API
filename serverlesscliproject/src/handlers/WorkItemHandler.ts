import { 
    createAzureWorkItem, 
    getAzureWorkItem, 
    updateAzureWorkItem, 
    deleteAzureWorkItem, 
    listAzureWorkItems 
} from '../services/WorkItemService';

const handleAction = async (action: string, payload: any) => {
    switch (action) {
        case "create":
            return await createAzureWorkItem(payload);
        case "get":
            return await getAzureWorkItem(payload.endpoint);
        case "update":
            return await updateAzureWorkItem(payload.id, payload.updates);
        case "delete":
            return await deleteAzureWorkItem(payload.id);
        case "list":
            return await listAzureWorkItems(payload.ids);
        default:
            throw new Error(`Unsupported action: ${action}`);
    }
};


export const handler = async (event: any) => {
    try {
        const record = event.Records && event.Records[0];
        if (!record) throw new Error("No SNS record found");

        const message = JSON.parse(record.Sns.Message);
        const action = message.action;
        const payload = message.payload;

        const result = await handleAction(action, payload);

        return {
            statusCode: 200,
            body: JSON.stringify({ message: `${action} completed`, result }),
        };
    } catch (error) {
        console.error("Work item handler error:", error);

        return {
            statusCode: 500,
            body: JSON.stringify({ error: error instanceof Error ? error.message : "An error occurred" }),
        };
    }
};

