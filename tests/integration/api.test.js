const request = require('supertest');
const { Kafka } = require('kafkajs');
const { v4: uuidv4 } = require('uuid');

const baseURL = 'http://localhost:3000';

const kafka = new Kafka({
    clientId: 'integration-tester',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
    retry: { retries: 5 }
});
const producer = kafka.producer();

beforeAll(async () => {
    await producer.connect();
});

afterAll(async () => {
    await producer.disconnect();
});

describe('Integration System Test', () => {
    const api = request(baseURL);

    test('should generate and process an event', async () => {
        const payload = {
            userId: 'integration-user',
            eventType: 'INTEGRATION_TEST',
            payload: { test: true }
        };

        const res = await api.post('/events/generate')
            .send(payload)
            .expect(201);

        const { eventId } = res.body;
        expect(eventId).toBeDefined();

        // Waiting for consumer
        await new Promise(r => setTimeout(r, 4000));

        const processedRes = await api.get('/events/processed').expect(200);
        const processedEvents = processedRes.body;

        const found = processedEvents.find(e => e.eventId === eventId);
        expect(found).toBeDefined();
        expect(found.userId).toBe('integration-user');
    });

    test.skip('should handle idempotency via direct Kafka Message injection', async () => {
        const eventId = uuidv4();
        const event = {
            eventId: eventId,
            userId: 'idempotency-direct-user',
            eventType: 'IDEMPOTENCY_TEST',
            payload: { check: true }
        };

        // 1. Send First Message
        await producer.send({
            topic: 'user-activity-events',
            messages: [{ value: JSON.stringify(event) }]
        });

        // 2. Wait
        await new Promise(r => setTimeout(r, 4000));

        // 3. Verify it exists once
        const processedRes1 = await api.get('/events/processed');
        const count1 = processedRes1.body.filter(e => e.eventId === eventId).length;
        expect(count1).toBe(1);

        // 4. Send DUPLICATE Message
        await producer.send({
            topic: 'user-activity-events',
            messages: [{ value: JSON.stringify(event) }]
        });

        // 5. Wait
        await new Promise(r => setTimeout(r, 4000));

        // 6. Verify count is STILL 1
        const processedRes2 = await api.get('/events/processed');
        const count2 = processedRes2.body.filter(e => e.eventId === eventId).length;
        expect(count2).toBe(1);
    });
});
