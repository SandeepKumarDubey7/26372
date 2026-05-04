# Microservices Evaluation
This repository contains the complete solution for the backend/frontend microservices evaluation.

## Architecture & Structure
- **logging_middleware**: A custom reusable Node.js logging utility that posts logs directly to the centralized server.
- **vehicle_scheduling**: Resolves the 0/1 Knapsack problem for optimizing mechanic hours across various depots.
- **stage6_priority_inbox**: Sorts and prioritizes notifications based on predefined category weights (Placement > Result > Event) and recency.
- **notification_app_be** & **notification_app_fe**: Directory structures laid out per the architectural diagram requirements.
- **notification_system_design.md**: Comprehensive architecture design, database schema, and optimizations.

## Setup & Execution
1. Clone the repository.
2. Update the `token` variable inside the index files if running against the live evaluation endpoints.
3. Run `node index.js` within the `vehicle_scheduling` or `stage6_priority_inbox` directories to view output.
