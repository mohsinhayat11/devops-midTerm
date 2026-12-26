# CSC418 DevOps: Containerised CI for the Assignment Submission Portal

**Student:** Mohsin Hayat

**Docker Hub:** https://hub.docker.com/r/mohsinmalak12/assignment-portal

Data is stored in DATA_DIR (/app/data in the container) on the named volume portal-data. The port is set by PORT (3000).

## Method 1: Dockerfile

~~~
docker build -t portal:1.0 .
docker run -d --name portal -p 3000:3000 -v portal-data:/app/data portal:1.0
docker run --rm portal:1.0 npm test
docker rm -f portal
~~~

## Method 2: Docker Compose

~~~
docker compose up -d --build
docker compose run --rm test
docker compose down
docker compose up -d
~~~

Open http://localhost:3000. Use only one method at a time, as both use port 3000.

`docker compose down` keeps the data. `docker compose down -v` also deletes the volume and all submissions.

## Jenkins pipeline

A GitHub webhook (through a Cloudflare tunnel) starts the Jenkinsfile on every push:
Docker Versions, Build, Test with Docker, Test with Compose, Deploy, Push to Docker Hub, Health Check.

A failing test skips the later stages, so the running portal and its data stay unchanged.
