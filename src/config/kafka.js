const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'event-driven-microservice',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
  retry: {
    initialRetryTime: 100,
    retries: 8
  }
});

const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'user-activity-consumer-group' });

module.exports = { kafka, producer, consumer };
