require('dotenv').config();
const express = require('express');
const eventsRouter = require('./routes/events.route');
const { connectProducer } = require('./services/producer.service');
const { startConsumer } = require('./services/consumer.service');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/events', eventsRouter);

// Basic health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP' });
});

const startServer = async () => {
    await connectProducer();
    await startConsumer();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();

module.exports = app;
