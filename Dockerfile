# Multi-stage Docker build for Project Management Application
FROM python:3.11-slim as backend

WORKDIR /backend
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY *.py ./
EXPOSE 3001

# Frontend build stage
FROM node:18-alpine as frontend-build

WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm install

COPY frontend/ ./
RUN npm run build

# Final stage
FROM python:3.11-slim

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install -r requirements.txt

# Copy backend files
COPY *.py ./

# Copy frontend build
COPY --from=frontend-build /frontend/build ./static

# Create requirements.txt
RUN pip freeze > requirements.txt

EXPOSE 3001
EXPOSE 5000

CMD ["python", "main.py"]