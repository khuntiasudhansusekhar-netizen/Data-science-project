import json
FILE_NAME = "employees.json"
#load data from file
def load_data():
    try:
        with open(FILE_NAME,"r") as file:
            return json.load(file)
    except:
        return []
#save data to file
def save_data(employees):
     with open(FILE_NAME,"w")as file:
         #
         json.dump(employees,file,indent=6)
#add employee
def add_employee():
    employees = load_data()
    emp = {
           "id":input("Enter Emplyee ID:"),
            "name":input("Enter Name:"),
            "depeartment":input("Enter Department:"),
            "salary":float(input("Enter salary:")),
            "email":input("Enter email:")
    }
    employees.append(emp)
    save_data(employees)
    print("Employee Added Successfully!")
#Search Employee
def search_employee():
    employees = load_data()
    emp_id = input("Enter Employee ID:")
    
    for emp in employees:
         if emp["id"] == emp_id:
           print(emp)
           return  
         else:
             print("Employee Not found!")
#update employee
def update_employee():
    employees = load_data()
    emp_id = input("Enter employee ID to update: ")

    for emp in employees:
        if emp["id"] == emp_id:
            emp["name"] = input("New Name: ")
            emp["department"] = input("New Department: ")
            emp["salary"] = float(input("New Salary: "))
            emp["email"] = input("New Email: ")

            save_data(employees)
            print("Employee updated successfully!")
            return

    print("Employee not found!")
#Delete Employee
def delete_employee():
    employees = load_data()
    emp_id = input("Enter Employee Id to delete:")
    #
    employees = [emp for emp in employees if emp["id"] != emp_id]
    save_data(employees)
    print("Employee Deleted! ")
#salary report
def salary_report():
    employees = load_data()
    total_salary = sum(emp["salary"] for emp in employees)
    print("\n salary Report")
    print("Total Employees:", len(employees))
    print("Total salary:", total_salary)

    if employees:
        highest = max(employees, key=lambda x:x["salary"])
        lowest = min(employees, key=lambda x:x["salary"])

        print("highest salary:", highest["name"],highest["salary"])
        print("lowest salary:",lowest["name"],lowest["salary"])

#department - wise report
def department_report():
    employees = load_data()

    departments = {}
    for emp in employees:
        dept = emp["department"]
        #

        if dept not in departments:
            departments[dept] = []
        departments[dept].append(emp)
    print("\n Department :{dept}")

    sorted_employees = sorted(
        emp_list,
        key=lambda x: x["slary"],
        reverse = True
    )
    for emp in sorted_employees:
        print(
            emp["id"],
            emp["name"],
            emp["salary"]
        )

#menu
while True:
    print("\n======= Employe managenment system ====")
    print("1. add employee")
    print("2. search employee")
    print("3. upadate employee")
    print("4. delete Employee")
    print("5.salary Report")
    print("6.Department -wise Report")
    print("7.Exit")


    choice = input("Enter choice:")
    if choice == "1":
        add_employee()
    elif choice == "2":
        search_employee()
    elif choice == "3":
        update_employee()
    elif choice == "4":
        delete_employee()
    elif choice == "5":
        salary_report()
    elif choice == "6":
        department_report()
    elif choice == "7":
        print("thank you!")
        break
    else:
        print("invalid  choice!")
    
        
    
    

       