#  NoteVault — Multi-Container Docker Compose App

A full-stack note-taking web application demonstrating multi-container orchestration with Docker Compose.
This project was built as a **lab assignment for the DevOps Fundamentals course**, covering:
- Writing `Dockerfile`s for multiple services
- Defining multi-service environments with `docker-compose.yml`
- Container networking via Docker bridge networks
- Data persistence using Docker named volumes



### Run the App

```bash
# Clone the repository
git clone https://github.com/kaushik-bhattarai/NoteVault.git
cd NoteVault
```

```bash
# Build and start all containers
docker compose up --build -d
```

```bash
# Check all containers are running
docker compose ps
```

Open **http://localhost** in your browser.

### Stop the App

```bash
docker compose down          # Stop containers
docker compose down --volumes  # Stop and delete DB data
```

##  License

MIT License
