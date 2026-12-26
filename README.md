# JobBridge — Full-Stack Recruitment Platform

JobBridge is an original, candidate-first job discovery and recruitment platform built as a full-stack DevOps portfolio project. It connects job seekers and recruiters through role-based workflows, searchable job listings, applications, and hiring status management.

> **Portfolio / learning project:** this repository demonstrates application development and delivery practices. It is not represented as a production-certified hiring service and has not undergone an independent penetration test or compliance review.

## Product capabilities

### Candidate experience
- Candidate registration and secure sign-in using JWT.
- Browse and search published opportunities by title, company, location, description, and skills.
- Filter by location and employment type; sort by newest or oldest.
- Save jobs in the current browser and filter to saved opportunities.
- View full role descriptions and submit applications.
- Track application progress.
- Maintain a candidate profile with headline, preferred location, and skills.

### Recruiter experience
- Recruiter registration and sign-in.
- Publish, edit, close, republish, and delete job postings.
- Review applicants for recruiter-owned jobs.
- Move applicants through reviewing, shortlisted, rejected, and hired states.
- Authorization checks prevent recruiters from managing another recruiter's roles or applicants.

### Engineering and operations
- React 18 + Vite frontend.
- Node.js + Express REST API.
- MongoDB + Mongoose data layer.
- Password hashing with bcryptjs and JWT-based authentication.
- Docker Compose development stack.
- GitHub Actions CI for backend tests and frontend production build.
- Prometheus application metrics and Grafana provisioning.
- Health and database-readiness endpoints.

## Architecture

```mermaid
flowchart LR
  U[Candidate / Recruiter] --> FE[React + Vite]
  FE -->|HTTPS / REST + JWT| API[Express API]
  API --> DB[(MongoDB)]
  API --> MET[Prometheus metrics]
  MET --> PROM[Prometheus]
  PROM --> GRAF[Grafana]
  GH[GitHub] --> CI[GitHub Actions CI]
  CI --> FE
  CI --> API
  FE -. deployed on .-> V[Vercel]
  API -. deployed on .-> R[Render]
  R --> AT[(MongoDB Atlas)]
```

## Live deployment

- Frontend: https://job-bridge-jet.vercel.app/
- Backend health: https://jobbridge-d3ou.onrender.com/api/health
- Backend readiness: https://jobbridge-d3ou.onrender.com/api/ready

A successful health response confirms the API process is responding. A successful readiness response confirms its MongoDB connection. Availability can vary with hosting plans and service sleep/cold starts.

## Run locally on Windows 10

### Prerequisites
- Git
- Docker Desktop with the WSL 2 backend
- PowerShell

### Start the complete stack
1. Clone the repository:
   ```powershell
   git clone https://github.com/sriramdevopseng/JobBridge.git
   cd JobBridge
   ```
2. Create your local environment file:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Edit `.env` and replace all example secrets/passwords with private values. Never commit this file.
4. Build and start:
   ```powershell
   docker compose up --build -d
   ```
5. Check containers:
   ```powershell
   docker compose ps
   docker compose logs --tail=100 api
   ```

### Local URLs

| Service | URL |
|---|---|
| Web application | http://localhost:8080 |
| API health | http://localhost:8080/api/health |
| API readiness | http://localhost:8080/api/ready |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 |

Stop the stack with `docker compose down`. Persistent database and monitoring data remain in named volumes. To remove volumes too, use `docker compose down -v` (this permanently deletes local volume data).

## API reference

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health |
| GET | `/api/ready` | Public | MongoDB readiness |
| GET | `/api/metrics` | Monitoring | Prometheus metrics |
| GET | `/api/jobs` | Public | Search published jobs |
| GET | `/api/jobs/:id` | Public | Read a job |
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Signed in | Current user |
| GET / PUT | `/api/users/me` | Signed in | Read/update profile |
| POST | `/api/jobs` | Recruiter | Publish a job |
| GET | `/api/jobs/mine` | Recruiter | List own jobs |
| PUT / DELETE | `/api/jobs/:id` | Job owner | Update/delete own job |
| POST | `/api/jobs/:id/apply` | Candidate | Apply to a published job |
| GET | `/api/applications/mine` | Candidate | Track own applications |
| GET | `/api/recruiter/jobs/:id/applications` | Job owner | Review applicants |
| PATCH | `/api/applications/:id/status` | Job owner | Update applicant status |

## CI/CD

The workflow in `.github/workflows/ci.yml` runs on pushes and pull requests to `main` / `master`. It installs backend dependencies and runs the Node test suite, then installs frontend dependencies and creates a Vite production build.

Vercel can deploy the frontend from the connected GitHub repository. Configure the frontend environment variable:

- `VITE_API_URL`: the base URL of the deployed backend, without a trailing slash.

Render can deploy the backend from the `backend` directory. Configure these environment variables in the hosting dashboard:

- `MONGO_URI`: MongoDB Atlas connection string.
- `JWT_SECRET`: long, random, private secret.
- `CORS_ORIGIN`: exact frontend origin, for example `https://job-bridge-jet.vercel.app`.

Never paste secrets into source files, README, screenshots, or chat. After changing environment variables, redeploy the affected service.

## Monitoring

The API exposes Prometheus metrics at `/api/metrics`. The Docker Compose stack includes Prometheus and Grafana provisioning. Review the Prometheus target status and create dashboards/alert rules in Grafana before using the stack for operational decisions.

## Security and production-readiness checklist

- [ ] Store secrets only in hosting secret managers or local ignored `.env` files.
- [ ] Use a unique, high-entropy JWT secret and rotate it if exposed.
- [ ] Restrict MongoDB Atlas network access to required sources where practical.
- [ ] Enable automated database backups and test restore procedures.
- [ ] Configure domain, HTTPS, and strict CORS origins.
- [ ] Add structured logs, error tracking, uptime checks, and actionable alerts.
- [ ] Add automated API integration and browser end-to-end tests.
- [ ] Review dependency vulnerabilities and keep dependencies updated.
- [ ] Perform security, privacy, accessibility, and load testing before production use.

## Suggested portfolio demo

1. Open the live site and search for a role such as DevOps.
2. Register a recruiter account and publish a sample role.
3. Register a candidate account, complete the profile, and apply.
4. Return as the recruiter and move the applicant to shortlisted.
5. Show the CI workflow, Docker Compose stack, Prometheus metrics, and Grafana dashboard.

## License

Add a license file before accepting external contributions. Use only original JobBridge branding, copy, and assets; do not imply affiliation with other job platforms.
