class EventStore {
    constructor() {
        this.events = [];
        this.processedEventIds = new Set();
    }

    addEvent(event) {
        if (this.processedEventIds.has(event.eventId)) {
            return false; // Duplicate
        }
        this.events.push(event);
        this.processedEventIds.add(event.eventId);
        return true; // New event
    }

    getAllEvents() {
        return this.events;
    }
}

const eventStore = new EventStore();
module.exports = eventStore;
