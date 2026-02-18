const { startConsumer } = require('../../src/services/consumer.service');
const { consumer } = require('../../src/config/kafka');
const eventStore = require('../../src/store/eventStore');

jest.mock('../../src/config/kafka', () => ({
    consumer: {
        connect: jest.fn(),
        subscribe: jest.fn(),
        run: jest.fn(),
    },
    producer: {} // Mock producer to avoid errors in other imports if any
}));

jest.mock('../../src/store/eventStore');

describe('Consumer Service', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    test('should connect and subscribe', async () => {
        await startConsumer();
        expect(consumer.connect).toHaveBeenCalled();
        expect(consumer.subscribe).toHaveBeenCalledWith({ topic: expect.any(String), fromBeginning: true });
        expect(consumer.run).toHaveBeenCalled();
    });

    test('should process message and add to store', async () => {
        const event = { eventId: '1', userId: 'user1', eventType: 'LOGIN' };

        // Manually trigger the eachMessage callback
        consumer.run.mockImplementation(async ({ eachMessage }) => {
            await eachMessage({
                topic: 'test-topic',
                partition: 0,
                message: { value: Buffer.from(JSON.stringify(event)) }
            });
        });

        eventStore.addEvent.mockReturnValue(true);

        await startConsumer();

        expect(eventStore.addEvent).toHaveBeenCalledWith(event);
    });
});
