# Architecture Overview

## System Design
The system is designed as a single microservice that handles both specific roles: **Producer** and **Consumer**, orchestrated alongside **Apache Kafka**.

### Components

1.  **API Layer (Express.js)**
    - Exposes REST endpoints for client interaction.
    - `POST /events/generate`: Validates input, adds metadata (timestamp, UUID), and delegates to the Producer Service.
    - `GET /events/processed`: Retrieves the current state from the In-Memory Store.

2.  **Producer Service**
    - Configured using `kafkajs`.
    - Connects to the Kafka Broker.
    - Publishes messages to the `user-activity-events` topic.
    - Handles connection logic and error logging.

3.  **Consumer Service**
    - Subscribes to `user-activity-events` as part of the `user-activity-consumer-group`.
    - Processes incoming messages.
    - **Idempotency Check**: Consults the Event Store to check if the `eventId` has already been processed.
    - **Processing**: Logs the event and persists it if new.

4.  **In-Memory Store**
    - A Singleton class (`EventStore`) maintaining:
      - `Set<string> processedEventIds`: For O(1) idempotency lookups.
      - `Array<UserEvent> events`: For storage and retrieval.
    - *Note*: In a production environment, this would be replaced by a persistent database (e.g., PostgreSQL, MongoDB) and a distributed cache (Redis) for idempotency.

5.  **Message Broker (Apache Kafka)**
    - Decouples the API generation from processing.
    - Ensures durability and ordering of messages within partitions.
    - managed via Zookeeper.

## Design Decisions

- **Node.js & KafkaJS**: Chose Node.js for its async nature, suitable for I/O heavy operations like messaging. `kafkajs` is a modern, robust client.
- **Idempotency**: Implemented at the consumer level using a unique `eventId`. This ensures that even if Kafka delivers a message twice (at-least-once delivery), the business logic executes only once.
- **Docker Compose**: Used to orchestrate the dependency on Kafka/Zookeeper, providing a consistent environment for development and testing.
- **Health Checks**: Added to `docker-compose.yml` to ensure dependent services (App -> Kafka -> Zookeeper) start in the correct order.

## Trade-offs
- **In-Memory Storage**: Simplifies the assignment but risks data loss on container restart.
- **Single Service**: Implementation of both producer/consumer in one process for simplicity. In a real-world scenario, these might be scaled independently.
