import numpy as np
from .generator import DATASETS, generate_student_data

def get_student_data():
    """Retrieves student data, generating it if it doesn't exist."""
    if DATASETS["students"] is None:
        generate_student_data()
    return DATASETS["students"]

def add_student_mark(name, math, science, english):
    """Appends a new student record to the global dataset."""
    data = get_student_data()
    n = len(data["student_id"])
    new_id = f"STD-{n + 1:06d}"
    
    # Concatenate new values to the existing NumPy arrays
    data["student_id"] = np.append(data["student_id"], new_id)
    data["name"] = np.append(data["name"], name)
    data["math"] = np.append(data["math"], int(math))
    data["science"] = np.append(data["science"], int(science))
    data["english"] = np.append(data["english"], int(english))
    
    return {
        "student_id": new_id,
        "name": name,
        "math": int(math),
        "science": int(science),
        "english": int(english)
    }

def analyze_student_marks():
    """Performs full statistical calculations on student dataset using vectorized NumPy operations."""
    data = get_student_data()
    
    math = data["math"]
    science = data["science"]
    english = data["english"]
    names = data["name"]
    ids = data["student_id"]
    
    n = len(ids)
    if n == 0:
        return {}
        
    # 1. Vectorized Calculations
    totals = math + science + english
    percentages = np.round(totals / 3.0, 2)
    
    # 2. Vectorized Grade Assignment (using np.select)
    conditions = [
        percentages >= 90,
        percentages >= 80,
        percentages >= 70,
        percentages >= 60,
        percentages >= 40
    ]
    choices = ["A", "B", "C", "D", "E"]
    grades = np.select(conditions, choices, default="F")
    
    # 3. Vectorized Rank Calculation (Handling ties via argsort of descending percentages)
    # argsort returns indices to sort ascending. Argsort on negative percentages gives descending.
    sorted_idx = np.argsort(-percentages)
    ranks = np.empty_like(sorted_idx)
    ranks[sorted_idx] = np.arange(1, n + 1)
    
    # 4. Statistical Summary Metrics
    # Math stats
    math_avg = float(np.mean(math))
    math_max = int(np.max(math))
    math_min = int(np.min(math))
    math_std = float(np.std(math))
    
    # Science stats
    sci_avg = float(np.mean(science))
    sci_max = int(np.max(science))
    sci_min = int(np.min(science))
    sci_std = float(np.std(science))
    
    # English stats
    eng_avg = float(np.mean(english))
    eng_max = int(np.max(english))
    eng_min = int(np.min(english))
    eng_std = float(np.std(english))
    
    # Overall statistics
    overall_avg = float(np.mean(percentages))
    overall_std = float(np.std(percentages))
    overall_max = float(np.max(percentages))
    overall_min = float(np.min(percentages))
    
    # 5. Top Performers (Top 10% of students by percentage)
    top_threshold = np.percentile(percentages, 90)
    top_mask = percentages >= top_threshold
    top_ids = ids[top_mask]
    top_names = names[top_mask]
    top_pcts = percentages[top_mask]
    top_grades = grades[top_mask]
    top_ranks = ranks[top_mask]
    
    # Take top 100 for output readability or display
    top_sort_idx = np.argsort(-top_pcts)[:100]
    top_performers = [
        {
            "student_id": str(top_ids[idx]),
            "name": str(top_names[idx]),
            "percentage": float(top_pcts[idx]),
            "grade": str(top_grades[idx]),
            "rank": int(top_ranks[idx])
        }
        for idx in top_sort_idx
    ]
    
    # 6. Failed Students (Percentage < 40)
    fail_mask = percentages < 40
    fail_ids = ids[fail_mask]
    fail_names = names[fail_mask]
    fail_pcts = percentages[fail_mask]
    fail_grades = grades[fail_mask]
    fail_ranks = ranks[fail_mask]
    
    # Take a sample of 100 failures for display
    fail_count = int(np.sum(fail_mask))
    fail_sample_idx = np.argsort(fail_pcts)[:100]
    failed_students = [
        {
            "student_id": str(fail_ids[idx]),
            "name": str(fail_names[idx]),
            "percentage": float(fail_pcts[idx]),
            "grade": str(fail_grades[idx]),
            "rank": int(fail_ranks[idx])
        }
        for idx in fail_sample_idx
    ]
    
    # 7. Grade Distribution (Histogram count)
    grade_keys, grade_counts = np.unique(grades, return_counts=True)
    grade_dist = dict(zip(grade_keys, [int(c) for c in grade_counts]))
    # Fill in missing grades if any
    for g in ["A", "B", "C", "D", "E", "F"]:
        if g not in grade_dist:
            grade_dist[g] = 0
            
    # Assemble report
    report = {
        "summary": {
            "total_students": n,
            "overall_average": round(overall_avg, 2),
            "overall_std_dev": round(overall_std, 2),
            "overall_highest": round(overall_max, 2),
            "overall_lowest": round(overall_min, 2),
            "fail_count": fail_count,
            "pass_rate": round((n - fail_count) / n * 100, 2) if n > 0 else 0
        },
        "subjects": {
            "math": {"average": round(math_avg, 2), "max": math_max, "min": math_min, "std_dev": round(math_std, 2)},
            "science": {"average": round(sci_avg, 2), "max": sci_max, "min": sci_min, "std_dev": round(sci_std, 2)},
            "english": {"average": round(eng_avg, 2), "max": eng_max, "min": eng_min, "std_dev": round(eng_std, 2)}
        },
        "grade_distribution": grade_dist,
        "top_performers": top_performers,
        "failed_students_sample": failed_students
    }
    return report

def get_paginated_students(page=1, limit=50, search_query=""):
    """Returns a slice of student records with calculations for displaying in frontend grids."""
    data = get_student_data()
    
    math = data["math"]
    science = data["science"]
    english = data["english"]
    names = data["name"]
    ids = data["student_id"]
    
    totals = math + science + english
    percentages = np.round(totals / 3.0, 2)
    
    conditions = [percentages >= 90, percentages >= 80, percentages >= 70, percentages >= 60, percentages >= 40]
    choices = ["A", "B", "C", "D", "E"]
    grades = np.select(conditions, choices, default="F")
    
    sorted_idx = np.argsort(-percentages)
    ranks = np.empty_like(sorted_idx)
    ranks[sorted_idx] = np.arange(1, len(percentages) + 1)
    
    # Filter by search_query if provided (case-insensitive)
    if search_query:
        search_lower = search_query.lower()
        # Vectorized string contains using numpy or list comprehension if needed
        # List comp is fine for filter masks
        mask = np.array([search_lower in name.lower() or search_lower in sid.lower() for sid, name in zip(ids, names)])
        filtered_idx = np.where(mask)[0]
    else:
        filtered_idx = np.arange(len(ids))
        
    total_records = len(filtered_idx)
    
    # Slice for pagination
    start = (page - 1) * limit
    end = start + limit
    sliced_idx = filtered_idx[start:end]
    
    records = [
        {
            "student_id": str(ids[idx]),
            "name": str(names[idx]),
            "math": int(math[idx]),
            "science": int(science[idx]),
            "english": int(english[idx]),
            "total": int(totals[idx]),
            "percentage": float(percentages[idx]),
            "grade": str(grades[idx]),
            "rank": int(ranks[idx])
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
