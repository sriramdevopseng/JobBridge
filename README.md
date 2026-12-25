# JobBridge — Full-Stack Job Search & Recruitment Platform

JobBridge is a portfolio full-stack recruitment portal with candidate and recruiter workflows, JWT authentication, MongoDB persistence, Docker Compose, GitHub Actions CI, optional AWS EC2 deployment, and Prometheus/Grafana monitoring.

## Features

### Candidate
- Register and sign in
- Browse and search published jobs
- Apply to jobs and track application status

### Recruiter
- Register and sign in as a recruiter
- Create job listings
- View applicants and update application status

### DevOps
- React + Vite frontend, Node.js + Express REST API, MongoDB
- Docker Compose for the app and monitoring stack
- GitHub Actions CI for backend tests and frontend build
- Optional SSH deployment workflow for AWS EC2
- Prometheus metrics and Grafana data source provisioning

## Run on Windows 10

**Prerequisite:** Docker Desktop with its WSL 2 backend enabled.

1. Download or clone this repository.
2. Copy `.env.example` to a new file named `.env`.
3. Change `JWT_SECRET` and `GRAFANA_ADMIN_PASSWORD` in `.env` to strong private values.
4. Open PowerShell in the repository folder and run:

```powershell
docker compose up --build -d
docker compose ps
```

Open the application at http://localhost:8080.

Other endpoints:
- API health: http://localhost:8080/api/health
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

The local Grafana username/password default to the values in `.env.example`; change them before use.

## Demo workflow

1. Register an account with the candidate role.
2. Register a second account with the recruiter role.
3. Sign in as recruiter and publish a job.
4. Sign in as candidate and apply.
5. Sign in as recruiter and update the applicant status.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| GET | `/api/ready` | Database readiness |
| GET | `/api/metrics` | Prometheus metrics |
| GET | `/api/jobs` | Search published jobs |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| POST | `/api/jobs` | Recruiter creates a job |
| POST | `/api/jobs/:id/apply` | Candidate applies |
| GET | `/api/applications/mine` | Candidate applications |
| PATCH | `/api/applications/:id/status` | Recruiter updates status |

## CI/CD

The workflow at `.github/workflows/ci.yml` runs backend tests and builds the frontend on pushes and pull requests.

The optional EC2 workflow is in `.github/workflows/deploy-ec2.yml`. Before enabling deployment, configure the repository secrets `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`, and `APP_ENV`. An Ubuntu EC2 instance with Docker Engine and the Docker Compose plugin is required. No AWS resources are created automatically.

## Monitoring

Prometheus scrapes `api:4000/api/metrics`. Grafana is configured with Prometheus as its data source. Create dashboards and alert rules before relying on monitoring for operations.

## Security notes

- Never commit `.env`, SSH private keys, access tokens or real user data.
- Replace all example passwords and JWT secrets.
- Restrict cloud network access; do not expose MongoDB or monitoring ports publicly.
- Use HTTPS, backups, least-privilege access and secret rotation before a production deployment.

This is an educational portfolio project, not a production-hardened service. It has not undergone a security audit or end-to-end deployment verification.
