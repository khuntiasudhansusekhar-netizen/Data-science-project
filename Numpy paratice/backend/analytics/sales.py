import numpy as np
from .generator import DATASETS, generate_sales_data

def get_sales_data():
    """Retrieves sales transaction dataset."""
    if DATASETS["sales"] is None:
        generate_sales_data()
    return DATASETS["sales"]

def analyze_sales():
    """Aggregates transactional sales data and forecasts future monthly revenue using NumPy."""
    data = get_sales_data()
    
    dates = data["date"] # Sorted YYYY-MM-DD string array
    quantities = data["quantity"]
    prices = data["price"]
    unit_costs = data["unit_cost"]
    
    n = len(dates)
    if n == 0:
        return {}
        
    # 1. Transaction-level Revenue and Profits
    revenues = np.round(quantities * prices, 2)
    costs = np.round(quantities * unit_costs, 2)
    profits = np.round(revenues - costs, 2)
    
    # Identify loss-making transactions
    loss_mask = profits < 0
    losses = np.abs(np.minimum(profits, 0)) # only positive value of losses
    
    # 2. Extract Month (YYYY-MM) from Date strings (first 7 characters)
    # Fast element-wise extraction
    months = np.array([d[:7] for d in dates])
    unique_months, month_indices = np.unique(months, return_inverse=True)
    
    # Group by month using NumPy's bincount
    num_months = len(unique_months)
    monthly_revenues = np.zeros(num_months)
    monthly_costs = np.zeros(num_months)
    monthly_profits = np.zeros(num_months)
    monthly_losses = np.zeros(num_months)
    monthly_tx_count = np.zeros(num_months, dtype=int)
    
    for i in range(num_months):
        mask = month_indices == i
        monthly_revenues[i] = np.sum(revenues[mask])
        monthly_costs[i] = np.sum(costs[mask])
        monthly_profits[i] = np.sum(profits[mask])
        monthly_losses[i] = np.sum(losses[mask])
        monthly_tx_count[i] = np.sum(mask)
        
    # 3. Monthly growth rate calculation (MoM % change in revenue)
    growth_rates = np.zeros(num_months)
    if num_months > 1:
        # MoM = (Rev_t - Rev_t-1) / Rev_t-1 * 100
        growth_rates[1:] = np.round((np.diff(monthly_revenues) / monthly_revenues[:-1]) * 100, 2)
        
    # 4. Best & Worst Months
    best_month_idx = np.argmax(monthly_revenues)
    worst_month_idx = np.argmin(monthly_revenues)
    
    # 5. Sales Forecast (Basic linear trend fitting using np.polyfit)
    x = np.arange(num_months)
    y = monthly_revenues
    
    # Fit line: y = mx + c (slope and intercept)
    slope, intercept = np.polyfit(x, y, 1)
    
    # Forecast for the next 6 months
    forecast_months_x = np.arange(num_months, num_months + 6)
    forecast_revenues = np.round(slope * forecast_months_x + intercept, 2)
    # Ensure forecast isn't negative
    forecast_revenues = np.maximum(forecast_revenues, 0.0)
    
    # Generate future month strings
    # Get last year & month
    last_year, last_month = map(int, unique_months[-1].split("-"))
    future_months = []
    curr_y, curr_m = last_year, last_month
    for _ in range(6):
        curr_m += 1
        if curr_m > 12:
            curr_m = 1
            curr_y += 1
        future_months.append(f"{curr_y}-{curr_m:02d}")
        
    # Combine actual and forecast for plotting
    monthly_details = [
        {
            "month": str(unique_months[i]),
            "revenue": round(float(monthly_revenues[i]), 2),
            "cost": round(float(monthly_costs[i]), 2),
            "profit": round(float(monthly_profits[i]), 2),
            "loss": round(float(monthly_losses[i]), 2),
            "transactions": int(monthly_tx_count[i]),
            "growth_rate": float(growth_rates[i]),
            "trend_line": round(float(slope * i + intercept), 2)
        }
        for i in range(num_months)
    ]
    
    forecast_details = [
        {
            "month": future_months[i],
            "forecasted_revenue": round(float(forecast_revenues[i]), 2),
            "trend_line": round(float(slope * (num_months + i) + intercept), 2)
        }
        for i in range(6)
    ]
    
    return {
        "summary": {
            "total_transactions": n,
            "total_revenue": round(float(np.sum(revenues)), 2),
            "total_cost": round(float(np.sum(costs)), 2),
            "total_profit": round(float(np.sum(profits)), 2),
            "total_loss": round(float(np.sum(losses)), 2),
            "average_transaction_value": round(float(np.mean(revenues)), 2),
            "best_month": {
                "month": str(unique_months[best_month_idx]),
                "revenue": round(float(monthly_revenues[best_month_idx]), 2)
            },
            "worst_month": {
                "month": str(unique_months[worst_month_idx]),
                "revenue": round(float(monthly_revenues[worst_month_idx]), 2)
            },
            "forecast_trend": {
                "monthly_slope": round(float(slope), 2),
                "direction": "upward" if slope > 0 else "downward"
            }
        },
        "monthly_data": monthly_details,
        "forecast_data": forecast_details
    }

def get_paginated_sales(page=1, limit=50, product_id="", search_query=""):
    """Returns granular transaction logs for table display."""
    data = get_sales_data()
    
    tx_ids = data["transaction_id"]
    dates = data["date"]
    product_ids = data["product_id"]
    quantities = data["quantity"]
    prices = data["price"]
    unit_costs = data["unit_cost"]
    
    revenues = np.round(quantities * prices, 2)
    costs = np.round(quantities * unit_costs, 2)
    profits = np.round(revenues - costs, 2)
    
    indices = np.arange(len(tx_ids))
    
    if product_id:
        indices = indices[product_ids[indices] == product_id]
        
    if search_query:
        sq_lower = search_query.lower()
        search_mask = np.array([sq_lower in product_ids[idx].lower() or sq_lower in tx_ids[idx].lower() for idx in indices])
        indices = indices[search_mask]
        
    total_records = len(indices)
    
    start = (page - 1) * limit
    end = start + limit
    sliced_idx = indices[start:end]
    
    records = [
        {
            "transaction_id": str(tx_ids[idx]),
            "date": str(dates[idx]),
            "product_id": str(product_ids[idx]),
            "quantity": int(quantities[idx]),
            "price": float(prices[idx]),
            "revenue": float(revenues[idx]),
            "unit_cost": float(unit_costs[idx]),
            "profit": float(profits[idx])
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
