#EMI calculatortry:
try:
    loan_amount = float(input("Enter the loan Amount:"))
    annual_rate = float(input("Enter Annual Interest Rate(%):"))
    years = int(input("Enter Loan Duration (Years):"))

    monthly_rate = annual_rate/(12*100)
    print("monthlyinterest rate is =", round(monthly_rate,4))
    months = years * 12
    emi = (loan_amount * monthly_rate * (1+monthly_rate)**months)/((1+monthly_rate)**months - 1)
    print("your monthly EMI is =",round(emi,2))
except ValueError:
    print("Please enter valid numeric values.")