import numpy as np
from .generator import DATASETS, generate_employee_data

def get_employee_data():
    """Retrieves employee data, generating it if it doesn't exist."""
    if DATASETS["employees"] is None:
        generate_employee_data()
    return DATASETS["employees"]

def calculate_taxes(salaries):
    """Vectorized calculation of progressive income taxes.
    Brackets:
    - Up to $50,000: 10%
    - $50,001 to $100,000: 15%
    - $100,001 to $180,000: 22%
    - Above $180,000: 30%
    """
    taxes = np.zeros_like(salaries, dtype=float)
    
    # Bracket 1
    m1 = salaries <= 50000
    taxes[m1] = salaries[m1] * 0.10
    
    # Bracket 2
    m2 = (salaries > 50000) & (salaries <= 100000)
    taxes[m2] = 50000 * 0.10 + (salaries[m2] - 50000) * 0.15
    
    # Bracket 3
    m3 = (salaries > 100000) & (salaries <= 180000)
    taxes[m3] = 50000 * 0.10 + 50000 * 0.15 + (salaries[m3] - 100000) * 0.22
    
    # Bracket 4
    m4 = salaries > 180000
    taxes[m4] = 50000 * 0.10 + 50000 * 0.15 + 80000 * 0.22 + (salaries[m4] - 180000) * 0.30
    
    return np.round(taxes, 2)

def calculate_bonuses(salaries, ratings):
    """Vectorized calculation of performance bonuses.
    Ratings:
    - 5: 15% bonus
    - 4: 8% bonus
    - 3: 3% bonus
    - 1 or 2: 0%
    """
    conditions = [ratings == 5, ratings == 4, ratings == 3]
    choices = [0.15, 0.08, 0.03]
    bonus_rates = np.select(conditions, choices, default=0.0)
    return np.round(salaries * bonus_rates, 2)

def apply_salary_increment(department=None, rating_threshold=3, percentage=5.0):
    """Selectively applies a salary increment using NumPy boolean masks."""
    data = get_employee_data()
    salaries = data["salary"]
    depts = data["department"]
    ratings = data["performance_rating"]
    
    # Create mask
    mask = ratings >= rating_threshold
    if department:
        mask = mask & (depts == department)
        
    inc_multiplier = 1 + (percentage / 100.0)
    
    # Modify in place vectorially
    salaries[mask] = (salaries[mask] * inc_multiplier).astype(int)
    
    return {
        "updated_records": int(np.sum(mask)),
        "percentage": percentage,
        "department": department,
        "rating_threshold": rating_threshold
    }

def analyze_employee_salaries():
    """Performs statistical analytics on employee salary records."""
    data = get_employee_data()
    
    salaries = data["salary"]
    ratings = data["performance_rating"]
    depts = data["department"]
    
    n = len(salaries)
    if n == 0:
        return {}
        
    # 1. Base Stats
    avg_sal = float(np.mean(salaries))
    max_sal = int(np.max(salaries))
    min_sal = int(np.min(salaries))
    std_sal = float(np.std(salaries))
    median_sal = float(np.median(salaries))
    
    # 2. Vectorized Taxes & Bonuses
    taxes = calculate_taxes(salaries)
    bonuses = calculate_bonuses(salaries, ratings)
    net_salaries = salaries + bonuses - taxes
    
    # 3. Department-wise analysis
    dept_report = {}
    unique_depts = np.unique(depts)
    for dept in unique_depts:
        d_mask = depts == dept
        d_salaries = salaries[d_mask]
        d_ratings = ratings[d_mask]
        d_taxes = taxes[d_mask]
        d_bonuses = bonuses[d_mask]
        d_net = net_salaries[d_mask]
        
        dept_report[dept] = {
            "count": int(len(d_salaries)),
            "average_salary": round(float(np.mean(d_salaries)), 2),
            "median_salary": round(float(np.median(d_salaries)), 2),
            "max_salary": int(np.max(d_salaries)),
            "min_salary": int(np.min(d_salaries)),
            "total_salary_pool": int(np.sum(d_salaries)),
            "total_bonus": round(float(np.sum(d_bonuses)), 2),
            "total_tax_collected": round(float(np.sum(d_taxes)), 2),
            "average_net_takehome": round(float(np.mean(d_net)), 2),
            "average_rating": round(float(np.mean(d_ratings)), 2)
        }
        
    # 4. Salary Distribution (Histograms for plotting)
    # 10 salary bins
    hist, bin_edges = np.histogram(salaries, bins=10)
    salary_dist = [
        {
            "bin_start": int(bin_edges[i]),
            "bin_end": int(bin_edges[i+1]),
            "count": int(hist[i])
        }
        for i in range(len(hist))
    ]
    
    return {
        "summary": {
            "total_employees": n,
            "average_salary": round(avg_sal, 2),
            "median_salary": round(median_sal, 2),
            "max_salary": max_sal,
            "min_salary": min_sal,
            "std_dev_salary": round(std_sal, 2),
            "total_salary_expense": int(np.sum(salaries)),
            "total_bonus_paid": round(float(np.sum(bonuses)), 2),
            "total_taxes_withheld": round(float(np.sum(taxes)), 2)
        },
        "departments": dept_report,
        "salary_distribution": salary_dist
    }

def get_paginated_employees(page=1, limit=50, department="", search_query=""):
    """Returns a paginated list of employees with computed taxes and net takehomes."""
    data = get_employee_data()
    
    ids = data["employee_id"]
    names = data["name"]
    depts = data["department"]
    salaries = data["salary"]
    ratings = data["performance_rating"]
    
    taxes = calculate_taxes(salaries)
    bonuses = calculate_bonuses(salaries, ratings)
    net_salaries = salaries + bonuses - taxes
    
    # Filter indices based on queries
    indices = np.arange(len(ids))
    
    if department:
        indices = indices[depts[indices] == department]
        
    if search_query:
        sq_lower = search_query.lower()
        search_mask = np.array([sq_lower in names[idx].lower() or sq_lower in ids[idx].lower() for idx in indices])
        indices = indices[search_mask]
        
    total_records = len(indices)
    
    # Pagination slicing
    start = (page - 1) * limit
    end = start + limit
    sliced_idx = indices[start:end]
    
    records = [
        {
            "employee_id": str(ids[idx]),
            "name": str(names[idx]),
            "department": str(depts[idx]),
            "salary": int(salaries[idx]),
            "performance_rating": int(ratings[idx]),
            "bonus": float(bonuses[idx]),
            "tax": float(taxes[idx]),
            "net_salary": float(net_salaries[idx])
        }
        for idx in sliced_idx
    ]
    
    return {
        "records": records,
        "total_records": total_records,
        "page": page,
        "limit": limit,
        "total_pages": int(np.ceil(total_records / limit))
    }
