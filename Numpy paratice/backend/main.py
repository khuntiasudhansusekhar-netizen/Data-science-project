import os
import io
import time
from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, Query, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

# Import analytics modules
from analytics import (
    DATASETS,
    generate_all_datasets,
    analyze_student_marks,
    add_student_mark,
    get_paginated_students,
    analyze_employee_salaries,
    apply_salary_increment,
    get_paginated_employees,
    analyze_sales,
    get_paginated_sales,
    analyze_inventory,
    get_paginated_inventory,
    analyze_weather,
    get_paginated_weather,
    analyze_finance,
    run_matrix_operation,
    run_all_benchmarks
)

import pandas as pd

app = FastAPI(title="Data Analytics Engine API", version="1.0.0")

# Enable CORS for local Vite development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory logs
SYSTEM_LOGS = []

def add_log(category: str, message: str, elapsed_ms: float = 0.0):
    """Adds a log record to the system audit trail."""
    log_entry = {
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3],
        "category": category,
        "message": message,
        "elapsed_ms": round(elapsed_ms, 2)
    }
    SYSTEM_LOGS.insert(0, log_entry) # Prepend to show latest first
    # Keep last 500 logs
    if len(SYSTEM_LOGS) > 500:
        SYSTEM_LOGS.pop()

# Request schemas
class StudentCreate(BaseModel):
    name: str
    math: int
    science: int
    english: int

class IncrementRequest(BaseModel):
    department: Optional[str] = None
    rating_threshold: int = 3
    percentage: float = 5.0

class MatrixRequest(BaseModel):
    matrix_a: List[List[float]]
    matrix_b: Optional[List[List[float]]] = None
    vector_b: Optional[List[float]] = None
    operation: str

# Application startup
@app.on_event("startup")
def startup_event():
    t_start = time.perf_counter()
    # Pre-generate standard datasets (using small records or full depending on startup)
    generate_all_datasets(force=False)
    t_end = time.perf_counter()
    add_log("System", "Analytics Engine initialized, synthetic datasets loaded.", (t_end - t_start) * 1000)

# General API status & statistics
@app.get("/api/status")
def get_status():
    counts = {}
    for key, data in DATASETS.items():
        if data is not None:
            # Length of first array inside dict
            first_key = list(data.keys())[0]
            counts[key] = len(data[first_key])
        else:
            counts[key] = 0
            
    return {
        "status": "Online",
        "datasets": counts,
        "timestamp": datetime.now().isoformat()
    }

# Force re-generation of datasets
@app.post("/api/generate")
def force_generate():
    t_start = time.perf_counter()
    generate_all_datasets(force=True)
    t_end = time.perf_counter()
    add_log("System", "Forced full re-generation of all 100k synthetic datasets.", (t_end - t_start) * 1000)
    return {"message": "All datasets re-generated successfully (100,000 records per module)."}

# Dashboard aggregator
@app.get("/api/dashboard")
def get_dashboard_summary():
    t_start = time.perf_counter()
    
    # Run summaries
    students = analyze_student_marks()
    employees = analyze_employee_salaries()
    sales = analyze_sales()
    weather = analyze_weather()
    inventory = analyze_inventory()
    finance = analyze_finance()
    
    t_end = time.perf_counter()
    add_log("Dashboard", "Aggregated global dashboard statistics.", (t_end - t_start) * 1000)
    
    return {
        "total_revenue": sales["summary"]["total_revenue"],
        "employee_count": employees["summary"]["total_employees"],
        "inventory_valuation": inventory["summary"]["total_valuation"],
        "student_pass_rate": students["summary"]["pass_rate"],
        "weather_readings_count": weather["summary"]["total_readings"],
        "operating_margin": finance["statement"]["ebitda_margin_percentage"] if finance else 0,
        "financial_health": finance["kpis"]["corporate_health"] if finance else "N/A"
    }

# --- STUDENT ANALYTICS ---
@app.get("/api/student/summary")
def get_student_summary():
    t_start = time.perf_counter()
    rep = analyze_student_marks()
    t_end = time.perf_counter()
    add_log("Students", "Analyzed student academic performance metrics.", (t_end - t_start) * 1000)
    return rep

@app.get("/api/student/records")
def get_student_records(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    search: str = Query("")
):
    return get_paginated_students(page, limit, search)

@app.post("/api/student/add")
def add_student(student: StudentCreate):
    t_start = time.perf_counter()
    res = add_student_mark(student.name, student.math, student.science, student.english)
    t_end = time.perf_counter()
    add_log("Students", f"Added academic record for student: {student.name}", (t_end - t_start) * 1000)
    return res

# --- EMPLOYEE ANALYTICS ---
@app.get("/api/employee/summary")
def get_employee_summary():
    t_start = time.perf_counter()
    rep = analyze_employee_salaries()
    t_end = time.perf_counter()
    add_log("Employees", "Analyzed employee salary and tax statistics.", (t_end - t_start) * 1000)
    return rep

@app.get("/api/employee/records")
def get_employee_records(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    department: str = Query(""),
    search: str = Query("")
):
    return get_paginated_employees(page, limit, department, search)

@app.post("/api/employee/increment")
def give_increment(req: IncrementRequest):
    t_start = time.perf_counter()
    res = apply_salary_increment(req.department, req.rating_threshold, req.percentage)
    t_end = time.perf_counter()
    add_log("Employees", f"Applied {req.percentage}% salary increment (Dept: {req.department or 'All'}, Ratings >= {req.rating_threshold}).", (t_end - t_start) * 1000)
    return res

# --- SALES ANALYTICS ---
@app.get("/api/sales/summary")
def get_sales_summary():
    t_start = time.perf_counter()
    rep = analyze_sales()
    t_end = time.perf_counter()
    add_log("Sales", "Processed sales trends and regression forecasts.", (t_end - t_start) * 1000)
    return rep

@app.get("/api/sales/records")
def get_sales_records(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    search: str = Query("")
):
    return get_paginated_sales(page, limit, "", search)

# --- INVENTORY ANALYTICS ---
@app.get("/api/inventory/summary")
def get_inventory_summary(low_stock: int = 30, high_val: int = 10000):
    t_start = time.perf_counter()
    rep = analyze_inventory(low_stock, high_val)
    t_end = time.perf_counter()
    add_log("Inventory", "Compiled inventory stock level alerts and assets.", (t_end - t_start) * 1000)
    return rep

@app.get("/api/inventory/records")
def get_inventory_records(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    category: str = Query(""),
    alert_type: str = Query(""),
    search: str = Query("")
):
    return get_paginated_inventory(page, limit, category, alert_type, search)

# --- WEATHER ANALYTICS ---
@app.get("/api/weather/summary")
def get_weather_summary():
    t_start = time.perf_counter()
    rep = analyze_weather()
    t_end = time.perf_counter()
    add_log("Weather", "Parsed weather sensor arrays and calculated weekly reports.", (t_end - t_start) * 1000)
    return rep

@app.get("/api/weather/records")
def get_weather_records(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    city: str = Query(""),
    search: str = Query("")
):
    return get_paginated_weather(page, limit, city, search)

# --- FINANCIAL ANALYTICS ---
@app.get("/api/financial/summary")
def get_financial_summary():
    t_start = time.perf_counter()
    rep = analyze_finance()
    t_end = time.perf_counter()
    add_log("Finance", "Compiled company-wide EBITDA statements and ROI KPIs.", (t_end - t_start) * 1000)
    return rep

# --- MATRIX CALCULATOR ---
@app.post("/api/matrix/calculate")
def calculate_matrix(req: MatrixRequest):
    t_start = time.perf_counter()
    res = run_matrix_operation(req.matrix_a, req.matrix_b, req.operation, req.vector_b)
    t_end = time.perf_counter()
    
    if res.get("success"):
        add_log("Matrix", f"Executed matrix operation: {req.operation}", (t_end - t_start) * 1000)
    else:
        add_log("Matrix", f"FAILED matrix operation: {req.operation}. Error: {res.get('error')}", (t_end - t_start) * 1000)
        
    return res

# --- PERFORMANCE BENCHMARKS ---
@app.get("/api/performance/benchmark")
def get_performance_benchmark():
    t_start = time.perf_counter()
    res = run_all_benchmarks()
    t_end = time.perf_counter()
    add_log("Benchmark", "Ran performance benchmarks (NumPy vs Pure Python).", (t_end - t_start) * 1000)
    return res

# --- AUDIT LOGS ---
@app.get("/api/logs")
def get_logs():
    return SYSTEM_LOGS

# --- EXPORT TO EXCEL/CSV ENDPOINTS ---
@app.get("/api/export/{module}")
def export_dataset(module: str, format: str = Query("csv")):
    if module not in DATASETS:
        raise HTTPException(status_code=400, detail="Invalid dataset module specified.")
        
    data = DATASETS[module]
    if data is None:
        raise HTTPException(status_code=400, detail="Dataset is currently empty. Generate data first.")
        
    t_start = time.perf_counter()
    # Fast convert numpy dict representation to Pandas DataFrame
    df = pd.DataFrame(data)
    
    # Export in-memory
    output = io.BytesIO()
    
    if format == "csv":
        df.to_csv(output, index=False)
        output.seek(0)
        media_type = "text/csv"
        filename = f"{module}_export_100k.csv"
    elif format == "excel":
        # Write using openpyxl engine
        with pd.ExcelWriter(output, engine="openpyxl") as writer:
            df.to_excel(writer, sheet_name="Data", index=False)
        output.seek(0)
        media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        filename = f"{module}_export_100k.xlsx"
    else:
        raise HTTPException(status_code=400, detail="Unsupported format. Choose 'csv' or 'excel'.")
        
    t_end = time.perf_counter()
    add_log("Export", f"Exported 100,000 {module} records to {format.upper()}.", (t_end - t_start) * 1000)
    
    headers = {
        "Content-Disposition": f"attachment; filename={filename}"
    }
    
    return StreamingResponse(output, media_type=media_type, headers=headers)


# --- SERVING REACT FRONTEND (PRODUCTION DEPLOYMENT) ---
# Serve frontend builds from /dist static directory
frontend_path = os.path.join(os.path.dirname(__file__), "../frontend/dist")
if os.path.exists(frontend_path):
    # Mount files
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_path, "assets")), name="assets")
    
    # Return index.html for any frontend client routing
    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        # Exclude API endpoints from routing to static index
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found.")
            
        file_path = os.path.join(frontend_path, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
            
        return FileResponse(os.path.join(frontend_path, "index.html"))
else:
    # Development fallback
    @app.get("/")
    def read_root():
        return {
            "message": "FastAPI is online. Frontend static directory is not yet compiled. Use Vite development server locally."
        }
