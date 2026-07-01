import numpy as np
from .generator import DATASETS, generate_inventory_data

def get_inventory_data():
    """Retrieves the inventory dataset, generating if needed."""
    if DATASETS["inventory"] is None:
        generate_inventory_data()
    return DATASETS["inventory"]

def analyze_inventory(low_stock_threshold=30, high_value_threshold=10000):
    """Analyzes inventory stocks, valuation, alerts, and category summaries."""
    data = get_inventory_data()
    
    pids = data["product_id"]
    categories = data["category"]
    quantities = data["quantity"]
    prices = data["price"]
    
    n = len(pids)
    if n == 0:
        return {}
        
    # 1. Vectorized Valuation
    total_values = np.round(quantities * prices, 2)
    total_inventory_value = np.sum(total_values)
    
    # 2. Low Stock Alerts (quantity < threshold)
    low_stock_mask = quantities < low_stock_threshold
    low_stock_count = int(np.sum(low_stock_mask))
    
    # 3. High Value Products (individual total value > threshold)
    high_val_mask = total_values > high_value_threshold
    high_val_count = int(np.sum(high_val_mask))
    
    # 4. Stock Statistics
    qty_mean = float(np.mean(quantities))
    qty_median = float(np.median(quantities))
    qty_std = float(np.std(quantities))
    qty_total = int(np.sum(quantities))
    
    price_mean = float(np.mean(prices))
    price_median = float(np.median(prices))
    price_max = float(np.max(prices))
    price_min = float(np.min(prices))
    
    # 5. Category-wise Breakdown
    unique_cats = np.unique(categories)
    category_summary = {}
    for cat in unique_cats:
        c_mask = categories == cat
        c_qtys = quantities[c_mask]
        c_prices = prices[c_mask]
        c_vals = total_values[c_mask]
        
        category_summary[cat] = {
            "item_count": int(len(c_qtys)),
            "total_stock": int(np.sum(c_qtys)),
            "average_price": round(float(np.mean(c_prices)), 2),
            "total_value": round(float(np.sum(c_vals)), 2),
            "low_stock_alerts": int(np.sum(c_qtys < low_stock_threshold))
        }
        
    # Samples for frontend quick views
    # Get top 50 high value items
    high_val_indices = np.where(high_val_mask)[0]
    high_val_sort_idx = high_val_indices[np.argsort(-total_values[high_val_mask])[:50]]
    high_value_items_sample = [
        {
            "product_id": str(pids[idx]),
            "category": str(categories[idx]),
            "quantity": int(quantities[idx]),
            "price": float(prices[idx]),
            "total_value": float(total_values[idx])
        }
        for idx in high_val_sort_idx
    ]
    
    # Get top 50 critical low stock items
    low_stock_indices = np.where(low_stock_mask)[0]
    low_stock_sort_idx = low_stock_indices[np.argsort(quantities[low_stock_mask])[:50]]
    low_stock_items_sample = [
        {
            "product_id": str(pids[idx]),
            "category": str(categories[idx]),
            "quantity": int(quantities[idx]),
            "price": float(prices[idx]),
            "total_value": float(total_values[idx])
        }
        for idx in low_stock_sort_idx
    ]
    
    return {
        "summary": {
            "total_unique_products": n,
            "total_stock_units": qty_total,
            "total_valuation": round(float(total_inventory_value), 2),
            "average_item_quantity": round(qty_mean, 2),
            "median_item_quantity": round(qty_median, 2),
            "quantity_std_dev": round(qty_std, 2),
            "average_item_price": round(price_mean, 2),
            "median_item_price": round(price_median, 2),
            "highest_item_price": round(price_max, 2),
            "lowest_item_price": round(price_min, 2),
            "low_stock_alerts_count": low_stock_count,
            "high_value_items_count": high_val_count
        },
        "categories": category_summary,
        "high_value_sample": high_value_items_sample,
        "low_stock_sample": low_stock_items_sample
    }

def get_paginated_inventory(page=1, limit=50, category="", alert_type="", search_query=""):
    """Fetches paginated list of inventory stock levels."""
    data = get_inventory_data()
    
    pids = data["product_id"]
    categories = data["category"]
    quantities = data["quantity"]
    prices = data["price"]
    total_values = np.round(quantities * prices, 2)
    
    indices = np.arange(len(pids))
    
    if category:
        indices = indices[categories[indices] == category]
        
    if alert_type == "low_stock":
        indices = indices[quantities[indices] < 30]
    elif alert_type == "high_value":
        indices = indices[total_values[indices] > 10000]
        
    if search_query:
        sq_lower = search_query.lower()
        search_mask = np.array([sq_lower in categories[idx].lower() or sq_lower in pids[idx].lower() for idx in indices])
        indices = indices[search_mask]
        
    total_records = len(indices)
    
    start = (page - 1) * limit
    end = start + limit
    sliced_idx = indices[start:end]
    
    records = [
        {
            "product_id": str(pids[idx]),
            "category": str(categories[idx]),
            "quantity": int(quantities[idx]),
            "price": float(prices[idx]),
            "total_value": float(total_values[idx]),
            "is_low_stock": bool(quantities[idx] < 30)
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
