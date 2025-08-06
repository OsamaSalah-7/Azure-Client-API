import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import dotenv from "dotenv";
import pino from "pino";

dotenv.config();
const logger = pino();

const REGION = process.env.MY_REGION;
const SECRET_NAME = process.env.AZURE_SECRET_NAME;

if (!REGION || !SECRET_NAME) {
    logger.error("Check your REGION and SECRET_NAME in .env file to be valid");
    process.exit(1);
}

const secretsClient = new SecretsManagerClient({ region: REGION });

export const getAzureApiToken = async (): Promise<Record<string, string>> => {
    if (!SECRET_NAME) {
        throw new Error("SECRET_NAME is not defined.");
    }

    const command = new GetSecretValueCommand({ SecretId: SECRET_NAME });

    try {
        const response = await secretsClient.send(command);

        if (!response.SecretString) {
            throw new Error("SecretString is empty or missing.");
        }

        return JSON.parse(response.SecretString);
    } catch (error) {
        logger.error(`Error retrieving Azure API token: ${error}`);
        throw new Error("Failed to retrieve Azure API token.");
    }
};
