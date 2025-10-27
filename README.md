# Pokédex Application

A full-stack Pokémon management app with NestJS backend, Vue 3 frontend, and PostgreSQL.

## 🚀 Quick Start

### Prerequisites

- Docker Desktop installed and running

### 1. Clone & Start

```bash
git clone https://github.com/Mohab96/pokedex.git
cd pokedex

docker compose up -d
```

### 2. Import Pokémon Data

```bash
docker compose exec api node dist/cli/import-pokeapi.command.js 151

# Or import from a JSON file
docker cp ~/Downloads/pokemons.json pokedex-api:/tmp/pokemons.json
docker compose exec api node dist/cli/import-json.command.js /tmp/pokemons.json
```

### 3. Access the App

- **Frontend**: http://localhost:8080
- **API**: http://localhost:3000/api

Done! 🎉

## 📖 Usage

### Manage Teams

Create a team via API:

```bash
# Create team
curl -X POST http://localhost:3000/api/v1/teams \
  -H "Content-Type: application/json" \
  -d '{"name": "My Team"}'

# Add Pokémon (IDs: 1, 4, 7)
curl -X POST http://localhost:3000/api/v1/teams/1 \
  -H "Content-Type: application/json" \
  -d '{"pokemons": [1, 4, 7]}'
```

Teams appear as colored cards on the homepage. Click to view team details.

## 🛠 Common Commands

```bash
docker compose down

docker compose logs -f

docker compose restart

docker compose down -v
```

## 🐛 Troubleshooting

**No Pokémon showing?**

```bash
# Check if data was imported
docker compose exec postgres psql -U postgres -d pokemons -c "SELECT COUNT(*) FROM \"Pokemon\";"
```

**Complete reset:**

```bash
docker compose down -v
docker compose up -d
docker compose exec api node dist/cli/import-pokeapi.command.js 151
```
