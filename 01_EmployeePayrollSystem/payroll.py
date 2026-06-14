import csv 
employees = []
#Read employee data 
with open('employees.csv', 'r') as file:
    reader = csv.DictReader(file)
    
    for row in reader:
        employees.append(row)


print("\n ====== Employee  details =======")


for emp in employees:
    print(
        emp["id"],
        emp["name"],
        emp["department"],
        emp["basic_salary"]

    )
#Calulate Salary
import csv
employees = []
with open('employees.csv', 'r') as file:
    reader = csv.DictReader(file)

    for row in reader:
        basic = float(row["basic_salary"])
        bonus = basic * 0.10
        total = basic+ bonus

        employees.append({
            "id": row["id"],
            "name": row["name"],
            "department": row["department"],
            "basic": basic,
            "bonus" : bonus,
            "total": total
        })
print("\n  ====== Employee Salary details =======")
for emp in employees:
    print(
        emp["name"],
        "Total salary:",
        emp["total"]
    )


#Generate Excel Salary Sheet
from openpyxl import Workbook
wb = Workbook()
ws = wb.active
ws.append([ "Name","ID", "department", "Basic","Bonus","Total Salary"])
for emp in employees:
    ws.append([
        
        emp["name"],
        emp["id"],
        emp["department"],
        emp["basic"],
        emp["bonus"],
        emp["total"]
    ])
wb.save("salary_report.xlsx")
print("Excel sheet Generated")

#Generate PDF Salary Slip
from reportlab.pdfgen import canvas
for emp in employees:
    pdf = canvas.Canvas(f"{emp['id']}.pdf")


    pdf.drawString(100, 750 ,"SALARY SLIP")
    pdf.drawString(100, 700, f"Employee ID: {emp['id']}")
    pdf.drawString(100, 680, f"Employee Name: {emp['name']}")
    pdf.drawString(100, 660, f"Department: {emp['department']}")
    pdf.drawString(100, 640, f"Basic Salary: {emp['basic']}")
    pdf.drawString(100, 620, f"Bonus: {emp['bonus']}")
    pdf.drawString(100, 600, f"Total Salary: {emp['total']}")
    pdf.save()
    print("pdf salary slips Generated")