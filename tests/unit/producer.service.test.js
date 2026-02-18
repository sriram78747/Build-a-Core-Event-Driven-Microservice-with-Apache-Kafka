const { publishEvent } = require('../../src/services/producer.service');
const { producer } = require('../../src/config/kafka');

jest.mock('../../src/config/kafka', () => ({
    producer: {
        connect: jest.fn(),
        send: jest.fn(),
        disconnect: jest.fn(),
    },
    consumer: {
        connect: jest.fn(),
        subscribe: jest.fn(),
        run: jest.fn(),
    }
}));

describe('Producer Service', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('should publish an event successfully', async () => {
        producer.send.mockResolvedValue(true);
        const event = { eventId: '1', userId: 'user1', eventType: 'LOGIN' };

        await publishEvent(event);

        expect(producer.send).toHaveBeenCalledTimes(1);
        expect(producer.send).toHaveBeenCalledWith({
            topic: expect.any(String),
            messages: [{ value: JSON.stringify(event) }],
        });
    });

    test('should handle publish errors', async () => {
        producer.send.mockRejectedValue(new Error('Kafka error'));
        const event = { eventId: '1', userId: 'user1', eventType: 'LOGIN' };

        await expect(publishEvent(event)).rejects.toThrow('Kafka error');
    });
});
