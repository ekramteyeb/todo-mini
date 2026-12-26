# todo-mini

A full-stack Todo application with automated CI/CD.

## Technology Stack

- React and Vite
- Node.js and Express
- MongoDB and Mongoose
- Docker and Docker Compose
- Nginx
- Kubernetes and Minikube
- GitHub Actions
- Docker Hub

## Run locally with Docker

docker compose up -d --build

Application: http://localhost:8080

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| GET | /api/todos | Get all todos |
| POST | /api/todos | Create todo |
| PATCH | /api/todos/:id | Update completion |
| DELETE | /api/todos/:id | Delete todo |

## Kubernetes

kubectl apply -k k8s/

minikube service frontend -n todo-mini --url

## CI/CD

GitHub Actions tests and builds the application,
publishes Docker images to Docker Hub, and deploys
to local Minikube using a self-hosted runner.
