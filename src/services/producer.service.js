const { producer } = require('../config/kafka');

const connectProducer = async () => {
    try {
        await producer.connect();
        console.log('Producer connected');
    } catch (error) {
        console.error('Error connecting producer:', error);
    }
};

const publishEvent = async (event) => {
    try {
        await producer.send({
            topic: process.env.KAFKA_TOPIC || 'user-activity-events',
            messages: [
                { value: JSON.stringify(event) },
            ],
        });
        console.log(`Event published: ${event.eventId}`);
        return true;
    } catch (error) {
        console.error('Error publishing event:', error);
        throw error;
    }
};

module.exports = { connectProducer, publishEvent };
