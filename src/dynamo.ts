import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { TodoItem } from './types';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = 'tec-practicantes-todo';

export const getTodos = async (): Promise<TodoItem[]> => {
    const result = await docClient.send(
        new ScanCommand({
            TableName: TABLE_NAME,
        })
    );

    return (result.Items as TodoItem[]) || [];
};

export const putTodo = async (todo: TodoItem): Promise<void> => {
    await docClient.send(
        new PutCommand({
            TableName: TABLE_NAME,
            Item: todo,
        })
    );
};
