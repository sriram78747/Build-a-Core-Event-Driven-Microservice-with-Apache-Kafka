const { Kafka } = require('kafkajs');
const { v4: uuidv4 } = require('uuid');

const kafka = new Kafka({
    clientId: 'manual-verifier',
    brokers: ['localhost:9092']
});

const producer = kafka.producer();

const verify = async () => {
    console.log("Starting Manual Verification...");

    // 1. Send a duplicate event
    const eventId = uuidv4();
    const event = {
        eventId: eventId,
        userId: 'manual-user',
        eventType: 'MANUAL_TEST',
        timestamp: new Date().toISOString(),
        payload: { check: 'idempotency' }
    };

    try {
        await producer.connect();

        console.log(`Sending first message: ${eventId}`);
        await producer.send({
            topic: 'user-activity-events',
            messages: [{ value: JSON.stringify(event) }]
        });

        console.log(`Sending duplicate message: ${eventId}`);
        await producer.send({
            topic: 'user-activity-events',
            messages: [{ value: JSON.stringify(event) }]
        });

        // 2. Send a malformed message
        console.log("Sending malformed message (non-JSON)...");
        await producer.send({
            topic: 'user-activity-events',
            messages: [{ value: 'THIS IS NOT JSON' }]
        });

        console.log("Messages sent. Please check consumer logs for 'Duplicate event ignored' and error handling.");

    } catch (e) {
        console.error("Verification failed", e);
    } finally {
        await producer.disconnect();
    }
};

verify();
