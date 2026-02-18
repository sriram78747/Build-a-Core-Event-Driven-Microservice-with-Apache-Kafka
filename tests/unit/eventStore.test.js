const eventStore = require('../../src/store/eventStore');

describe('EventStore', () => {
    beforeEach(() => {
        // Reset store before each test
        eventStore.events = [];
        eventStore.processedEventIds = new Set();
    });

    test('should add a new event', () => {
        const event = { eventId: '1', userId: 'user1', eventType: 'LOGIN' };
        const result = eventStore.addEvent(event);
        expect(result).toBe(true);
        expect(eventStore.getAllEvents()).toHaveLength(1);
    });

    test('should not add a duplicate event', () => {
        const event = { eventId: '1', userId: 'user1', eventType: 'LOGIN' };
        eventStore.addEvent(event);
        const result = eventStore.addEvent(event);
        expect(result).toBe(false);
        expect(eventStore.getAllEvents()).toHaveLength(1);
    });

    test('should retrieve all events', () => {
        eventStore.addEvent({ eventId: '1', userId: 'user1', eventType: 'LOGIN' });
        eventStore.addEvent({ eventId: '2', userId: 'user2', eventType: 'LOGOUT' });
        expect(eventStore.getAllEvents()).toHaveLength(2);
    });
});
