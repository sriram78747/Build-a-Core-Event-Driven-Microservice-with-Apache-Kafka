# Core Event-Driven Microservice with Apache Kafka

## Overview
This project is a resilient event-driven microservice built with **Node.js**, **Express**, and **Apache Kafka**. It demonstrates core concepts of distributed systems including:
- **Event Production**: Publishing immutable events to a Kafka topic.
- **Event Consumption**: Processing events with robust error handling.
- **Idempotency**: Ensuring events are processed exactly once.
- **Microservices Architecture**: Containerized setup using Docker and Docker Compose.

## Features
- **Producer Service**: REST API (`POST /events/generate`) to publish user activity events.
- **Consumer Service**: Kafka consumer that processes events and stores them in memory.
- **Idempotency**: Prevents duplicate processing of events with the same `eventId`.
- **Query API**: REST API (`GET /events/processed`) to retrieve processed events.
- **Dockerized**: specific `docker-compose.yml` for Zookeeper, Kafka, and the App Service.

## Prerequisites
- Docker and Docker Compose installed.
- Node.js (for local development/testing, optional).

## Setup and Running

1. **Clone the repository** (if applicable).
2. **Start the services**:
   ```bash
   docker-compose up -d --build
   ```
   This command starts Zookeeper, Kafka, and the Application Service. The first run may take a few minutes to download images.

3. **Check status**:
   ```bash
   docker-compose ps
   ```
   Ensure all services are `Up` (healthy).

## API Documentation

### 1. Generate Event (Producer)
- **Endpoint**: `POST /events/generate`
- **Body**:
  ```json
  {
    "userId": "user123",
    "eventType": "LOGIN",
    "payload": { "device": "mobile" }
  }
  ```
- **Response** (201 Created):
  ```json
  {
    "eventId": "uuid-string",
    "status": "Event published"
  }
  ```

### 2. Get Processed Events (Query)
- **Endpoint**: `GET /events/processed`
- **Response** (200 OK):
  ```json
  [
    {
      "eventId": "uuid-string",
      "userId": "user123",
      "eventType": "LOGIN",
      "timestamp": "2023-10-27T10:00:00.000Z",
      "payload": { "device": "mobile" }
    }
  ]
  ```

## Running Tests

The project includes both unit and integration tests.

### Run tests using Docker (Recommended)
You can run the tests inside the running application container:
```bash
docker-compose exec app-service npm test
```

### Run tests locally
Prerequisite: Ensure Kafka is running via Docker and accessible at `localhost:9092`.
```bash
npm install
npm test
```

## Project Structure
- `src/`: Source code
  - `config/`: Kafka configuration
  - `routes/`: Express routes
  - `services/`: Producer and Consumer logic
  - `store/`: In-memory data store
- `tests/`: Unit and Integration tests
