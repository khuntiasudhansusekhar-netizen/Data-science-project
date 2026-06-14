import mysql.connector


conn = mysql.connector.connect(
    host="localhost",
    user="root",
    password="root",
    database="employee_db"
)

cursor = conn.cursor()

# Add Employee
def add_employee():
    emp_id = input("Enter Employee ID: ")
    name = input("Enter Name: ")
    department = input("Enter Department: ")
    salary = float(input("Enter Salary: "))
    email = input("Enter Email: ")

    sql = """
    INSERT INTO employees
    (id, name, department, salary, email)
    VALUES (%s, %s, %s, %s, %s)
    """

    values = (emp_id, name, department, salary, email)

    cursor.execute(sql, values)
    conn.commit()

    print("Employee Added Successfully!")


# Search Employee
def search_employee():
    emp_id = input("Enter Employee ID: ")

    sql = "SELECT * FROM employees WHERE id=%s"

    cursor.execute(sql, (emp_id,))

    result = cursor.fetchone()

    if result:
        print("\nEmployee Found")
        print("ID:", result[0])
        print("Name:", result[1])
        print("Department:", result[2])
        print("Salary:", result[3])
        print("Email:", result[4])
    else:
        print("Employee Not Found!")


# Update Employee
def update_employee():
    emp_id = input("Enter Employee ID: ")

    name = input("New Name: ")
    department = input("New Department: ")
    salary = float(input("New Salary: "))
    email = input("New Email: ")

    sql = """
    UPDATE employees
    SET name=%s,
        department=%s,
        salary=%s,
        email=%s
    WHERE id=%s
    """

    values = (
        name,
        department,
        salary,
        email,
        emp_id
    )

    cursor.execute(sql, values)
    conn.commit()

    if cursor.rowcount > 0:
        print("Employee Updated Successfully!")
    else:
        print("Employee Not Found!")


# Delete Employee
def delete_employee():
    emp_id = input("Enter Employee ID: ")

    sql = "DELETE FROM employees WHERE id=%s"

    cursor.execute(sql, (emp_id,))
    conn.commit()

    if cursor.rowcount > 0:
        print("Employee Deleted Successfully!")
    else:
        print("Employee Not Found!")


# View All Employees
def view_employees():
    cursor.execute("SELECT * FROM employees")

    employees = cursor.fetchall()

    if employees:
        print("\n===== EMPLOYEE LIST =====")

        for emp in employees:
            print(emp)
    else:
        print("No Employees Found!")


# Salary Report
def salary_report():

    cursor.execute("""
    SELECT
        COUNT(*),
        SUM(salary),
        MAX(salary),
        MIN(salary)
    FROM employees
    """)

    result = cursor.fetchone()

    print("\n===== SALARY REPORT =====")
    print("Total Employees:", result[0])
    print("Total Salary:", result[1])
    print("Highest Salary:", result[2])
    print("Lowest Salary:", result[3])


# Department Wise Report
def department_report():

    sql = """
    SELECT department,
           id,
           name,
           salary
    FROM employees
    ORDER BY department, salary DESC
    """

    cursor.execute(sql)

    rows = cursor.fetchall()

    print("\n===== DEPARTMENT REPORT =====")

    for row in rows:
        print(row)


# Main Menu
while True:

    print("\n========== EMPLOYEE MANAGEMENT SYSTEM ==========")
    print("1. Add Employee")
    print("2. Search Employee")
    print("3. Update Employee")
    print("4. Delete Employee")
    print("5. View All Employees")
    print("6. Salary Report")
    print("7. Department Wise Report")
    print("8. Exit")

    choice = input("Enter Choice: ")

    if choice == "1":
        add_employee()

    elif choice == "2":
        search_employee()

    elif choice == "3":
        update_employee()

    elif choice == "4":
        delete_employee()

    elif choice == "5":
        view_employees()

    elif choice == "6":
        salary_report()

    elif choice == "7":
        department_report()

    elif choice == "8":
        print("Thank You!")
        break

    else:
        print("Invalid Choice!")

conn.close()