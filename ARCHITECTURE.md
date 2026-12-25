# JobBridge Architecture

```mermaid
flowchart TB
  Browser[Candidate / Recruiter Browser] --> Nginx[Nginx + React SPA]
  Nginx --> API[Express REST API]
  API --> DB[(MongoDB)]
  API --> Metrics[/Prometheus Metrics/]
  Prom[Prometheus] --> Metrics
  Grafana[Grafana Dashboards] --> Prom
  Git[GitHub Push] --> CI[GitHub Actions CI]
  CI --> Deploy[SSH Deployment Workflow]
  Deploy --> EC2[AWS EC2 Docker Host]
  EC2 --> Nginx
  EC2 --> API
  EC2 --> DB
```
