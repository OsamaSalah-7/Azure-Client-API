import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import dotenv from "dotenv";

dotenv.config();

const snsClient = new SNSClient({ region: process.env.MY_REGION });

export const publishSNSMessage = async (topicArn: string, message: object): Promise<void> => {
  if (!topicArn) {
    throw new Error("SNS_TOPIC_ARN is not defined.");
  }

  const params = {
    TopicArn: topicArn,
    Message: JSON.stringify(message),
  };

  try {
    const result = await snsClient.send(new PublishCommand(params));
    console.log(`SNS Message Published. MessageId: ${result.MessageId}`);
  } catch (error) {
    console.error("Failed to publish SNS message:", error);
    throw error;
  }
};
