import numpy as np
from .sales import analyze_sales
from .employee import analyze_employee_salaries
from .inventory import analyze_inventory

def analyze_finance():
    """Aggregates financials across Sales, Employees, and Inventory to compute corporate health metrics."""
    sales_rep = analyze_sales()
    emp_rep = analyze_employee_salaries()
    inv_rep = analyze_inventory()
    
    if not sales_rep or not emp_rep or not inv_rep:
        return {}
        
    # Extract figures
    revenue = sales_rep["summary"]["total_revenue"]
    cogs = sales_rep["summary"]["total_cost"]
    sales_loss = sales_rep["summary"]["total_loss"]
    
    salaries = emp_rep["summary"]["total_salary_expense"]
    bonuses = emp_rep["summary"]["total_bonus_paid"]
    
    inventory_val = inv_rep["summary"]["total_valuation"]
    
    # Financial Calculations
    gross_profit = revenue - cogs
    gross_margin = (gross_profit / revenue) * 100 if revenue > 0 else 0
    
    opex = salaries + bonuses
    operating_income = gross_profit - opex # EBITDA
    operating_margin = (operating_income / revenue) * 100 if revenue > 0 else 0
    
    # Financial KPIs
    financial_health = "Excellent"
    if operating_income < 0:
        financial_health = "Critical (Loss Making)"
    elif operating_margin < 10.0:
        financial_health = "Fair"
    elif operating_margin < 20.0:
        financial_health = "Good"
        
    return {
        "statement": {
            "operating_revenue": round(revenue, 2),
            "cost_of_goods_sold": round(cogs, 2),
            "gross_profit": round(gross_profit, 2),
            "gross_margin_percentage": round(gross_margin, 2),
            "operating_expenses": round(opex, 2),
            "operating_income_ebitda": round(operating_income, 2),
            "ebitda_margin_percentage": round(operating_margin, 2),
            "inventory_asset_value": round(inventory_val, 2),
            "sales_promotional_loss": round(sales_loss, 2)
        },
        "kpis": {
            "corporate_health": financial_health,
            "operating_ratio": round((opex + cogs) / revenue * 100, 2) if revenue > 0 else 0,
            "asset_turnover": round(revenue / inventory_val, 2) if inventory_val > 0 else 0,
            "employee_revenue_yield": round(revenue / emp_rep["summary"]["total_employees"], 2)
        }
    }
