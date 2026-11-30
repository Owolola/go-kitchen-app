import { ChatMessage } from '../types';

export const getChatbotResponse = async (
    newMessage: string,
    history: ChatMessage[]
): Promise<string> => {
    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            message: newMessage,
            history,
        }),
    });

    const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
    };

    if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
    }

    if (!data.reply) {
        throw new Error('Empty response received from assistant.');
    }

    return data.reply;
};