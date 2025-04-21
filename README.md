# Risk Management Platform

A comprehensive React-based Risk Management Platform that leverages advanced AI and interactive design to simplify complex risk detection and monitoring workflows.

## Docker Setup Instructions

### Prerequisites
- Docker Desktop installed on your machine
- Git (to clone the repository)

### Running with Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd risk-management-platform
   ```

2. **Start the application**
   ```bash
   docker-compose up
   ```

   This will build the Docker image and start the container. The application will be available at http://localhost:5000

3. **To stop the application**
   ```bash
   docker-compose down
   ```

### Running with Docker directly

1. **Build the Docker image**
   ```bash
   docker build -t risk-management-platform .
   ```

2. **Run the container**
   ```bash
   docker run -p 5000:5000 -d risk-management-platform
   ```

3. **To stop the container**
   ```bash
   # Find the container ID
   docker ps
   
   # Stop the container
   docker stop <container-id>
   ```

## Key Features

- Modern minimalist interface with clean dashboard layout
- Real-time transaction monitoring widgets
- AI-driven risk scoring and rule configuration
- Geographic risk monitoring with global region selection
- Auto Risk Protect with customizable risk categories
- Interactive Risk Orchestration workflow engine
- Customer 360 Risk Graph for holistic risk assessment