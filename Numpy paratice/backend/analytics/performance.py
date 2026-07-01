import time
import numpy as np
from .generator import get_student_data, get_employee_data, get_inventory_data

def run_student_benchmark():
    """Benchmarks grade assignment for 100,000 students (NumPy vs Pure Python)."""
    data = get_student_data()
    math = data["math"]
    science = data["science"]
    english = data["english"]
    
    # Pre-calculate totals & percentages so we only benchmark the grade classification logic
    totals = math + science + english
    percentages = totals / 3.0
    
    # 1. Pure Python Loop
    pct_list = percentages.tolist()
    start_py = time.perf_counter()
    py_grades = []
    for pct in pct_list:
        if pct >= 90:
            g = "A"
        elif pct >= 80:
            g = "B"
        elif pct >= 70:
            g = "C"
        elif pct >= 60:
            g = "D"
        elif pct >= 40:
            g = "E"
        else:
            g = "F"
        py_grades.append(g)
    end_py = time.perf_counter()
    py_time = (end_py - start_py) * 1000 # in ms
    
    # 2. Vectorized NumPy (np.select)
    start_np = time.perf_counter()
    conditions = [
        percentages >= 90,
        percentages >= 80,
        percentages >= 70,
        percentages >= 60,
        percentages >= 40
    ]
    choices = ["A", "B", "C", "D", "E"]
    np_grades = np.select(conditions, choices, default="F")
    end_np = time.perf_counter()
    np_time = (end_np - start_np) * 1000 # in ms
    
    # Assert correctness
    assert len(py_grades) == len(np_grades), "Benchmark length mismatch"
    
    return {
        "operation": "Student Grade Categorization",
        "record_count": len(pct_list),
        "python_time_ms": round(py_time, 3),
        "numpy_time_ms": round(np_time, 3),
        "speedup_factor": round(py_time / max(np_time, 0.0001), 1)
    }

def run_employee_benchmark():
    """Benchmarks progressive tax calculation for 100,000 employees."""
    data = get_employee_data()
    salaries = data["salary"]
    salaries_list = salaries.tolist()
    
    # 1. Pure Python Loop
    start_py = time.perf_counter()
    py_taxes = []
    for s in salaries_list:
        tax = 0.0
        if s <= 50000:
            tax = s * 0.10
        elif s <= 100000:
            tax = 50000 * 0.10 + (s - 50000) * 0.15
        elif s <= 180000:
            tax = 50000 * 0.10 + 50000 * 0.15 + (s - 100000) * 0.22
        else:
            tax = 50000 * 0.10 + 50000 * 0.15 + 80000 * 0.22 + (s - 180000) * 0.30
        py_taxes.append(round(tax, 2))
    end_py = time.perf_counter()
    py_time = (end_py - start_py) * 1000 # in ms
    
    # 2. NumPy Vectorized Mask
    start_np = time.perf_counter()
    np_taxes = np.zeros_like(salaries, dtype=float)
    
    m1 = salaries <= 50000
    np_taxes[m1] = salaries[m1] * 0.10
    
    m2 = (salaries > 50000) & (salaries <= 100000)
    np_taxes[m2] = 50000 * 0.10 + (salaries[m2] - 50000) * 0.15
    
    m3 = (salaries > 100000) & (salaries <= 180000)
    np_taxes[m3] = 50000 * 0.10 + 50000 * 0.15 + (salaries[m3] - 100000) * 0.22
    
    m4 = salaries > 180000
    np_taxes[m4] = 50000 * 0.10 + 50000 * 0.15 + 80000 * 0.22 + (salaries[m4] - 180000) * 0.30
    np_taxes = np.round(np_taxes, 2)
    end_np = time.perf_counter()
    np_time = (end_np - start_np) * 1000 # in ms
    
    return {
        "operation": "Employee Tax Bracket Analysis",
        "record_count": len(salaries_list),
        "python_time_ms": round(py_time, 3),
        "numpy_time_ms": round(np_time, 3),
        "speedup_factor": round(py_time / max(np_time, 0.0001), 1)
    }

def run_inventory_benchmark():
    """Benchmarks item total valuation multiplication for 100,000 inventory products."""
    data = get_inventory_data()
    quantities = data["quantity"]
    prices = data["price"]
    
    q_list = quantities.tolist()
    p_list = prices.tolist()
    
    # 1. Pure Python Loop
    start_py = time.perf_counter()
    py_vals = []
    for q, p in zip(q_list, p_list):
        py_vals.append(round(q * p, 2))
    end_py = time.perf_counter()
    py_time = (end_py - start_py) * 1000 # in ms
    
    # 2. NumPy Element-wise Multiplication
    start_np = time.perf_counter()
    np_vals = np.round(quantities * prices, 2)
    end_np = time.perf_counter()
    np_time = (end_np - start_np) * 1000 # in ms
    
    return {
        "operation": "Inventory Asset Valuation (Mult)",
        "record_count": len(q_list),
        "python_time_ms": round(py_time, 3),
        "numpy_time_ms": round(np_time, 3),
        "speedup_factor": round(py_time / max(np_time, 0.0001), 1)
    }

def run_all_benchmarks():
    """Runs all three benchmarks and returns comparison aggregates."""
    student_res = run_student_benchmark()
    employee_res = run_employee_benchmark()
    inventory_res = run_inventory_benchmark()
    
    return [student_res, employee_res, inventory_res]
