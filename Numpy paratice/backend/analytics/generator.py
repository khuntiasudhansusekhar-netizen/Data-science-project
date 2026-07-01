import numpy as np
import pandas as pd
from datetime import datetime, timedelta

# Seed for reproducibility
np.random.seed(42)

# Helper lists for realistic names
FIRST_NAMES = np.array(["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", 
                        "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
                        "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa",
                        "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra", "Donald", "Ashley",
                        "Steven", "Dorothy", "Paul", "Kimberly", "Andrew", "Emily", "Joshua", "Donna"])

LAST_NAMES = np.array(["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
                       "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas",
                       "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White",
                       "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young",
                       "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores"])

DEPARTMENTS = np.array(["Engineering", "Sales", "Marketing", "Finance", "Human Resources"])
DEP_PROBS = np.array([0.40, 0.25, 0.15, 0.10, 0.10])

CITIES = np.array(["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", 
                   "Seattle", "Miami", "Denver", "Boston", "San Francisco"])

# Dictionary to hold the datasets globally in memory for simplicity
# In a real app this might be cached or written to a DB/temporary parquet files,
# but keeping them in memory via a global dictionary is perfect for this analytics engine.
DATASETS = {
    "students": None,
    "employees": None,
    "sales": None,
    "inventory": None,
    "weather": None
}

def generate_student_data(n=100000):
    """Generates student marks data for n students."""
    student_ids = np.array([f"STD-{i:06d}" for i in range(1, n + 1)])
    
    # Vectorized name generation
    first_choice = np.random.choice(FIRST_NAMES, size=n)
    last_choice = np.random.choice(LAST_NAMES, size=n)
    names = np.char.add(np.char.add(first_choice, " "), last_choice)
    
    # Generate marks for Math, Science, and English
    # Normally distributed marks, centered around 72, std_dev=12, capped at 0-100
    math_marks = np.clip(np.random.normal(loc=74, scale=12, size=n), 0, 100).astype(int)
    science_marks = np.clip(np.random.normal(loc=70, scale=14, size=n), 0, 100).astype(int)
    english_marks = np.clip(np.random.normal(loc=75, scale=10, size=n), 0, 100).astype(int)
    
    # Store in a dict of NumPy arrays
    data = {
        "student_id": student_ids,
        "name": names,
        "math": math_marks,
        "science": science_marks,
        "english": english_marks
    }
    DATASETS["students"] = data
    return data

def generate_employee_data(n=100000):
    """Generates employee salary data for n employees."""
    employee_ids = np.array([f"EMP-{i:06d}" for i in range(1, n + 1)])
    
    # Names
    first_choice = np.random.choice(FIRST_NAMES, size=n)
    last_choice = np.random.choice(LAST_NAMES, size=n)
    names = np.char.add(np.char.add(first_choice, " "), last_choice)
    
    # Departments (probabilities skewed)
    departments = np.random.choice(DEPARTMENTS, size=n, p=DEP_PROBS)
    
    # Salaries (Log-normal distribution, right-skewed, scale to typical ranges)
    # Log-normal mean=11.1 (exp(11.1) ~= $66k), sigma=0.4
    raw_salaries = np.random.lognormal(mean=11.1, sigma=0.35, size=n)
    # Scale and clip to $30k - $250k
    salaries = np.clip(raw_salaries * 1000, 32000, 260000).astype(int)
    
    # Performance rating: 1 to 5 stars
    performance_rating = np.random.choice([1, 2, 3, 4, 5], size=n, p=[0.05, 0.15, 0.50, 0.20, 0.10])
    
    data = {
        "employee_id": employee_ids,
        "name": names,
        "department": departments,
        "salary": salaries,
        "performance_rating": performance_rating
    }
    DATASETS["employees"] = data
    return data

def generate_sales_data(n=100000):
    """Generates n sales transaction records over the last 3 years."""
    tx_ids = np.array([f"TX-{i:06d}" for i in range(1, n + 1)])
    
    # Generate dates over 3 years (1095 days)
    start_date = datetime.now() - timedelta(days=1095)
    random_days = np.random.randint(0, 1095, size=n)
    # Convert to dates
    dates = np.array([start_date + timedelta(days=int(d)) for d in random_days])
    
    # Sort dates to simulate a stream of incoming transactions
    sort_idx = np.argsort(dates)
    dates = dates[sort_idx]
    
    # Convert dates to ISO string formats for frontend ease
    date_strs = np.array([d.strftime("%Y-%m-%d") for d in dates])
    
    # Product IDs (100 distinct products)
    product_ids = np.array([f"PRD-{i:03d}" for i in np.random.randint(1, 101, size=n)])
    
    # Quantity sold (Zipf distribution like: mostly 1-2, rarely up to 10)
    quantities = np.clip(np.random.zipf(a=2.0, size=n), 1, 12)
    
    # Product base prices (predefined array mapped to products)
    # Let's say PRD-001 has base price, etc. We can generate prices per product ID
    # For speed, we will generate product base prices first and map them
    product_base_prices = np.random.exponential(scale=50, size=100) + 5.0 # values between 5 and ~300
    product_base_prices = np.clip(product_base_prices, 5.0, 500.0)
    
    # Extract product number (1-100) from IDs
    prod_indices = np.array([int(pid.split("-")[1]) - 1 for pid in product_ids])
    prices = np.round(product_base_prices[prod_indices], 2)
    
    # Compute cost of goods sold (COGS) - typically 40% to 70% of price
    cogs_percentages = np.random.uniform(0.40, 0.70, size=n)
    unit_costs = np.round(prices * cogs_percentages, 2)
    
    data = {
        "transaction_id": tx_ids,
        "date": date_strs,
        "product_id": product_ids,
        "quantity": quantities,
        "price": prices,
        "unit_cost": unit_costs
    }
    DATASETS["sales"] = data
    return data

def generate_inventory_data(n=100000):
    """Generates stock and price levels for n warehouse products."""
    product_ids = np.array([f"PRD-{i:06d}" for i in range(1, n + 1)])
    
    # Product Categories
    categories = np.array(["Electronics", "Apparel", "Home & Kitchen", "Office Supplies", "Automotive", "Books"])
    cat_choices = np.random.choice(categories, size=n, p=[0.20, 0.25, 0.20, 0.15, 0.10, 0.10])
    
    # Quantities in stock: Power law / Log-normal (mostly low stock, few highly stocked items)
    stock_quantities = np.clip(np.random.lognormal(mean=3.5, sigma=1.0, size=n), 0, 1000).astype(int)
    
    # Unit prices: Correlated with category
    # Base prices per category
    cat_price_centers = {"Electronics": 450, "Apparel": 45, "Home & Kitchen": 85, "Office Supplies": 15, "Automotive": 120, "Books": 25}
    base_prices = np.array([cat_price_centers[cat] for cat in cat_choices])
    # Add noise to price
    prices = np.clip(base_prices + np.random.normal(scale=base_prices * 0.25, size=n), 1.99, 5000.0)
    prices = np.round(prices, 2)
    
    data = {
        "product_id": product_ids,
        "category": cat_choices,
        "quantity": stock_quantities,
        "price": prices
    }
    DATASETS["inventory"] = data
    return data

def generate_weather_data(n=100000):
    """Generates sensor temperature/humidity/rainfall data for n readings."""
    # Select cities randomly for each reading
    city_choices = np.random.choice(CITIES, size=n)
    
    # Generates a sequence of days (offset from today) to simulate a continuous timeline
    # E.g. ~10,000 readings per city over ~10 years
    days_offset = np.random.randint(0, 3650, size=n)
    
    # Compute base temperature using sinusoidal seasonal variation
    # Day of year:
    day_of_year = days_offset % 365
    
    # City temperature baseline offsets (Phoenix is hot, Seattle is cold, etc.)
    city_temps = {
        "New York": 12, "Los Angeles": 19, "Chicago": 10, "Houston": 21, "Phoenix": 25,
        "Seattle": 9, "Miami": 25, "Denver": 10, "Boston": 11, "San Francisco": 14
    }
    temp_baselines = np.array([city_temps[city] for city in city_choices])
    
    # Seasonal sine wave (peaks around day 200 - July)
    seasonal_effect = np.sin((day_of_year - 100) * 2 * np.pi / 365) * 12.0
    
    # Add random fluctuation (weather daily changes)
    temp_noise = np.random.normal(scale=4.0, size=n)
    
    temperatures = np.round(temp_baselines + seasonal_effect + temp_noise, 1) # in Celsius
    
    # Humidity: Negatively correlated with temperature, plus noise
    # (High temp = lower humidity, low temp/rain = high humidity)
    humidity_base = 80 - (temperatures - 10) * 1.5
    humidity_noise = np.random.normal(scale=10.0, size=n)
    humidity = np.clip(humidity_base + humidity_noise, 10, 100).astype(int)
    
    # Rainfall: Zero-inflated distribution
    # 80% chance of no rain (0.0 mm), 20% chance of rain (following an exponential distribution)
    is_raining = np.random.binomial(n=1, p=0.20, size=n)
    rain_amount = np.random.exponential(scale=8.0, size=n) * is_raining
    rainfall = np.round(rain_amount, 1)
    
    # Generate timestamp strings
    start_date = datetime.now() - timedelta(days=3650)
    timestamps = np.array([(start_date + timedelta(days=int(d), hours=np.random.randint(0, 24))).strftime("%Y-%m-%d %H:%M") for d in days_offset])
    
    # Sort by timestamp to simulate timeline stream
    sort_idx = np.argsort(timestamps)
    
    data = {
        "timestamp": timestamps[sort_idx],
        "city": city_choices[sort_idx],
        "temperature": temperatures[sort_idx],
        "humidity": humidity[sort_idx],
        "rainfall": rainfall[sort_idx]
    }
    DATASETS["weather"] = data
    return data

def generate_all_datasets(force=False):
    """Generates all datasets if they don't already exist."""
    print("Generating synthetic datasets of 100,000 records each...")
    if DATASETS["students"] is None or force:
        generate_student_data()
    if DATASETS["employees"] is None or force:
        generate_employee_data()
    if DATASETS["sales"] is None or force:
        generate_sales_data()
    if DATASETS["inventory"] is None or force:
        generate_inventory_data()
    if DATASETS["weather"] is None or force:
        generate_weather_data()
    print("All datasets generated successfully!")

# Auto-generate when imported to prevent None Reference Errors
# (Only small n during start to keep startup fast, will scale up when triggered)
if __name__ == "__main__":
    generate_all_datasets()
