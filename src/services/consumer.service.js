const { consumer } = require('../config/kafka');
const eventStore = require('../store/eventStore');

const startConsumer = async () => {
    try {
        await consumer.connect();
        console.log('Consumer connected');

        await consumer.subscribe({ topic: process.env.KAFKA_TOPIC || 'user-activity-events', fromBeginning: true });

        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                try {
                    const event = JSON.parse(message.value.toString());

                    // Log required fields
                    console.log(`Received Event: ID=${event.eventId}, User=${event.userId}, Type=${event.eventType}`);

                    // Idempotency check and storage
                    const isNew = eventStore.addEvent(event);
                    if (isNew) {
                        console.log(`Event stored: ${event.eventId}`);
                    } else {
                        console.log(`Duplicate event ignored: ${event.eventId}`);
                    }
                } catch (error) {
                    console.error('Error processing message:', error);
                }
            },
        });
    } catch (error) {
        console.error('Error starting consumer:', error);
    }
};

module.exports = { startConsumer };
