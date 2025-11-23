import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';
import { getTodos, putTodo } from './dynamo';
import { TodoItem } from './types';

export const handler = async (
    event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
    console.log('Event:', JSON.stringify(event, null, 2));

    try {
        if (event.httpMethod === 'GET') {
            const todos = await getTodos();

            return {
                statusCode: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                body: JSON.stringify(todos),
            };
        }

        if (event.httpMethod === 'POST') {
            const body = JSON.parse(event.body || '{}');

            if (!body.titulo || typeof body.titulo !== 'string') {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                    },
                    body: JSON.stringify({
                        error: 'el titulo es requerido y de tipo string',
                    }),
                };
            }

            if (body.titulo.trim().length === 0) {
                return {
                    statusCode: 400,
                    headers: {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*',
                    },
                    body: JSON.stringify({
                        error: 'el titulo no puede estar vacío',
                    }),
                };
            }

            const todo: TodoItem = {
                id: body.id || uuidv4(),
                titulo: body.titulo.trim(),
                completada: body.completada ?? false,
            };

            await putTodo(todo);

            return {
                statusCode: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                body: JSON.stringify(todo),
            };
        }

        return {
            statusCode: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({
                error: `Método ${event.httpMethod} no soportado`,
            }),
        };
    } catch (error) {
        console.error('Error:', error);

        return {
            statusCode: 500,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({
                error: 'Error interno del servidor',
                message: error instanceof Error ? error.message : 'Error desconocido',
            }),
        };
    }
};
