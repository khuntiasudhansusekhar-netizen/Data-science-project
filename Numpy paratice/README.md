# Data Analytics Engine - Large Dataset NumPy Processing

A full-stack, high-performance Data Analytics Engine designed to generate and analyze **500,000 active records** (100,000 records across 5 distinct domains) using vectorized NumPy operations. 

It compiles all calculations in memory and serves a state-of-the-art, glassmorphism React web dashboard to visualize distributions, trends, matrices, and performance comparisons.

---

## Key Modules & Features

1. **Student Analytics**: Performs academic grades sorting, percentages, and student rankings on 100,000 profiles.
2. **Employee Analytics**: Computes progressive income tax brackets and rating-based bonuses. Features a selective salary raise applicator.
3. **Sales Analytics**: Aggregates month-over-month profit/loss figures and performs linear trend forecasting using least-squares regressions.
4. **Inventory Analysis**: Runs stock levels asset valuation, triggers low-stock alerts, and categorizes assets.
5. **Weather Analysis**: Parses daily sensor temperature, humidity, and zero-inflated rainfall telemetry into weekly trends.
6. **Financial Analytics (Capstone)**: Combines sales revenue, employee expenses, and warehouse values into corporate operating income statement KPIs.
7. **Matrix Linear Algebra**: Interactive calculator for matrix dimensions, transposition, multiplication, determinants, inverses, eigenvalues, and equation systems solving (\(Ax=b\)).
8. **Performance Benchmarks**: Measures execution speed differences between NumPy vectorizations and pure Python iterative loops.

---

## Local Execution Quickstart

The easiest way to run the full application on Windows is using the automated PowerShell script:

1. Open PowerShell in the project directory.
2. Run the command:
   ```powershell
   ./run_app.ps1
   ```
3. The script will automatically:
   - Check and install Python dependencies.
   - Run `npm install` for React.
   - Ask whether to run in **Production Mode** (builds frontend, starts single server on port `8000`) or **Development Mode** (concurrent hot-reloading dev servers on port `5173` and `8000`).

### Manual Dev Execution (Terminal Side-by-Side)

If you prefer to start the servers manually:

* **Backend Dev Server**:
  ```bash
  pip install -r backend/requirements.txt
  python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
  ```
* **Frontend Dev Server**:
  ```bash
  cd frontend
  npm install
  npm run dev
  ```
  Open `http://localhost:5173` in your browser.

---

## Production & Containerized Deployment

This project serves compiled assets directly from the FastAPI server, consolidating the entire app onto a **single port (8000)** with no CORS configuration required.

### 1. Docker Deployment (Recommended)

To spin up the containerized stack:

```bash
# Build and start container
docker-compose up --build -d
```

Access the application at `http://localhost:8000`.

### 2. Manual Production Serve

To package and run manually:

```bash
# Build React static files
cd frontend
npm install
npm run build
cd ..

# Run FastAPI Production server
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

---

## Cloud Deployment Guide

### Option A: Render.com (Easiest Free Cloud Hosting)
1. Push this project to GitHub.
2. Create a new **Web Service** on Render.
3. Choose the **Docker** runtime option (Render will automatically detect the root `Dockerfile`).
4. Set the environment variable `PORT` to `8000`.
5. Deploy. Render will build the React assets and host the FastAPI server on a single public URL.

### Option B: AWS Elastic Beanstalk / ECS
- Create a multi-container Docker platform or configure Beanstalk to run the single `Dockerfile`.
- Map incoming HTTP port `80` to container port `8000`.

### Option C: Google Cloud Run (Serverless Container Hosting)
1. Build and push the image to Google Container Registry (GCR):
   ```bash
   gcloud builds submit --tag gcr.io/your-project-id/analytics-engine
   ```
2. Deploy to Cloud Run:
   ```bash
   gcloud run deploy analytics-engine --image gcr.io/your-project-id/analytics-engine --platform managed --port 8000 --allow-unauthenticated
   ```
