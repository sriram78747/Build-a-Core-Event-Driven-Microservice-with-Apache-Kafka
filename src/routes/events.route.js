const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { publishEvent } = require('../services/producer.service');
const eventStore = require('../store/eventStore');
const router = express.Router();

router.post('/generate', async (req, res) => {
    const { userId, eventType, payload } = req.body;

    if (!userId || !eventType) {
        return res.status(400).json({ error: 'userId and eventType are required' });
    }

    const event = {
        eventId: uuidv4(),
        userId,
        eventType,
        timestamp: new Date().toISOString(),
        payload: payload || {}
    };

    try {
        await publishEvent(event);
        res.status(201).json({ eventId: event.eventId, status: 'Event published' });
    } catch (error) {
        console.error('Failed to publish event:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/processed', (req, res) => {
    const events = eventStore.getAllEvents();
    res.status(200).json(events);
});

module.exports = router;
