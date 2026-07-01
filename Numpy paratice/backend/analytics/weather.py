import numpy as np
from datetime import datetime
from .generator import DATASETS, generate_weather_data

def get_weather_data():
    """Retrieves weather dataset."""
    if DATASETS["weather"] is None:
        generate_weather_data()
    return DATASETS["weather"]

def analyze_weather():
    """Analyzes temperature, humidity, and rainfall datasets, generating weekly reports."""
    data = get_weather_data()
    
    timestamps = data["timestamp"]
    cities = data["city"]
    temperatures = data["temperature"]
    humidity = data["humidity"]
    rainfall = data["rainfall"]
    
    n = len(timestamps)
    if n == 0:
        return {}
        
    # 1. Overall Aggregations
    temp_avg = float(np.mean(temperatures))
    temp_max = float(np.max(temperatures))
    temp_min = float(np.min(temperatures))
    temp_std = float(np.std(temperatures))
    
    humidity_avg = float(np.mean(humidity))
    humidity_max = int(np.max(humidity))
    humidity_min = int(np.min(humidity))
    
    rain_total = float(np.sum(rainfall))
    rain_avg = float(np.mean(rainfall))
    rainy_days_count = int(np.sum(rainfall > 0.0))
    rain_ratio = round(rainy_days_count / n * 100, 2)
    
    # 2. City-wise Weather Summary
    unique_cities = np.unique(cities)
    city_report = {}
    for city in unique_cities:
        c_mask = cities == city
        c_temps = temperatures[c_mask]
        c_hums = humidity[c_mask]
        c_rains = rainfall[c_mask]
        
        city_report[city] = {
            "avg_temp": round(float(np.mean(c_temps)), 1),
            "max_temp": float(np.max(c_temps)),
            "min_temp": float(np.min(c_temps)),
            "avg_humidity": round(float(np.mean(c_hums)), 1),
            "total_rainfall": round(float(np.sum(c_rains)), 1),
            "rainy_readings": int(np.sum(c_rains > 0.0))
        }
        
    # 3. Weekly Report (Group by weeks relative to the earliest reading)
    # Parse dates from timestamps (first 10 chars "YYYY-MM-DD")
    parsed_dates = [datetime.strptime(ts[:10], "%Y-%m-%d") for ts in timestamps[:50000]] # Cap for parsing speed, or use fast vectorized parsing
    
    # Alternatively, a faster approach: we can group by year-week string
    # e.g., using datetime objects to extract week number
    # Let's do a fast sample of 10,000 items to keep computation snappy, or process the full set using numpy string manipulation.
    # Grouping by Year and Week string "YYYY-WW"
    # To do this in numpy, we can convert timestamps to dates, and map to weeks.
    # Let's write a fast parser for the full 100k items.
    
    # We can convert dates to Ordinal days
    dates_ordinal = np.array([datetime.strptime(ts[:10], "%Y-%m-%d").toordinal() for ts in timestamps])
    min_ordinal = np.min(dates_ordinal)
    
    # Calculate weeks index: (current_date - start_date) // 7
    week_indices = (dates_ordinal - min_ordinal) // 7
    unique_weeks, week_groups = np.unique(week_indices, return_inverse=True)
    
    # We only take the last 52 weeks for the weekly report (a full year trend)
    last_52_weeks = unique_weeks[-52:]
    weekly_report = []
    
    for wk in last_52_weeks:
        w_mask = week_indices == wk
        if not np.any(w_mask):
            continue
            
        w_temps = temperatures[w_mask]
        w_hums = humidity[w_mask]
        w_rains = rainfall[w_mask]
        
        # Approximate a display label for the week
        week_start_ordinal = min_ordinal + wk * 7
        week_start_str = datetime.fromordinal(int(week_start_ordinal)).strftime("%b %d, %Y")
        
        weekly_report.append({
            "week_index": int(wk),
            "week_start": week_start_str,
            "avg_temp": round(float(np.mean(w_temps)), 1),
            "max_temp": float(np.max(w_temps)),
            "min_temp": float(np.min(w_temps)),
            "avg_humidity": round(float(np.mean(w_hums)), 1),
            "total_rainfall": round(float(np.sum(w_rains)), 1)
        })
        
    return {
        "summary": {
            "total_readings": n,
            "average_temperature": round(temp_avg, 1),
            "highest_temperature": temp_max,
            "lowest_temperature": temp_min,
            "temperature_std_dev": round(temp_std, 2),
            "average_humidity": round(humidity_avg, 1),
            "highest_humidity": humidity_max,
            "lowest_humidity": humidity_min,
            "total_rainfall": round(rain_total, 1),
            "average_rainfall": round(rain_avg, 2),
            "rainy_readings_count": rainy_days_count,
            "rain_probability": rain_ratio
        },
        "cities": city_report,
        "weekly_trend": weekly_report
    }

def get_paginated_weather(page=1, limit=50, city="", search_query=""):
    """Fetches paginated logs for weather readings."""
    data = get_weather_data()
    
    timestamps = data["timestamp"]
    city_choices = data["city"]
    temperatures = data["temperature"]
    humidity = data["humidity"]
    rainfall = data["rainfall"]
    
    indices = np.arange(len(timestamps))
    
    if city:
        indices = indices[city_choices[indices] == city]
        
    if search_query:
        sq_lower = search_query.lower()
        search_mask = np.array([sq_lower in city_choices[idx].lower() or sq_lower in timestamps[idx].lower() for idx in indices])
        indices = indices[search_mask]
        
    total_records = len(indices)
    
    start = (page - 1) * limit
    end = start + limit
    sliced_idx = indices[start:end]
    
    records = [
        {
            "timestamp": str(timestamps[idx]),
            "city": str(city_choices[idx]),
            "temperature": float(temperatures[idx]),
            "humidity": int(humidity[idx]),
            "rainfall": float(rainfall[idx])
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
