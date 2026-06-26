
import os
#list to store students
students = []
#load data from file
def load_data():
    if os.path.exists("students.txt"):
        with open ("students.text","r") as file:
            for line in file:
                data = line.strip().split(",")


                if len(data) == 3:
                    students.append({
                        "id":data[0],
                        "name":data[1],
                        "course":data[2]
                    })
#save data to file 
def save_data():
    with open("students.text","w") as file:
        for student in students:
            file.write(
                f"{student['id']},{student['name']},{student['course']}\n"
            )

#login system 
def login():
    username = input("Enter username:")
    password = input("Enter password:")
    if username == "admin" and password == "1234":
        print("\n Login successful!")
        return True
    else:
        print("\nInvalid Username or password")
        return False
#add studnet 
def add_student():
    student_id = input("Enter studnet Id:")
    name = input("Enter student name:")
    course = input("Enter course:")

    students.append({
          "id":student_id,
          "name":name,
          "course":course
    })
    save_data()
    print("student added successfully!")
#view students
def view_students():
    if len(students)==0:
        print("No students found!")
        return
    print("\n--- student records ----")

    for student in students:
        print(f"ID  :{student['id']}")
        print(f"Name :{student['name']}")
        print(f"course :{student['course']}")
        print("-"* 25)
#search student
def search_student():
    sid = input("Enter student ID to Search:")

    for student in students:
        if student["id"] == sid:
            print("\n student found!")
            print(f"ID : {student['id']}")
            print(f"Name:{student['name']}")
            print(f"course:{student['course']}")
            return
    print("student not found!")
#update student
def update_student():
    sid = input("enter student Id to update:")

    for student in students:
        if student["id"] == sid:
            student["name"] = input("Enter new Name:")
            student["course"] = input("Enter  new course:")
            save_data()
            print("student update successfully!")
            return
        print("student not found!")
#delete student
def delete_student():
    sid = input("Enter student Id to delete:")

    for student in students:
        if student["id"] == sid:
            students.remove(student)
            save_data()

            print("student deleted successfully!")
            return
        print("student not found!")
# #main program 
# load_data()

# if login():
#     while True:
#         print("\n===== student MANAGEMENT SYSTEM ====")
#         print("1. Add student")
#         print("2. view students")
#         print("3. search student")
#         print("4.update student")
#         print("5. Delete student")
#         print("6. Exit")
#         try:
#             choice = int(input("Enter your choice:"))
#             if choice == 1:
#                 add_student()
#             elif choice == 2:
#                 view_students()
#             elif choice == 3:
#                 search_student()
#             elif choice == 4:
#                 update_student()
#             elif choice == 5:
#                 delete_student()
#             elif choice == 6:
#                 print("thank you!")
#                 break
#             else:
#                 print("Invalid choice!")
#         except ValueError:
#             print("please Enter Numbers only!")
        
    # Main Program
load_data()

if login():
    while True:
        print("\n===== STUDENT MANAGEMENT SYSTEM =====")
        print("1. Add Student")
        print("2. View Students")
        print("3. Search Student")
        print("4. Update Student")
        print("5. Delete Student")
        print("6. Exit")

        try:
            choice = int(input("Enter your choice: "))

            match choice:
                case 1:
                    add_student()

                case 2:
                    view_students()

                case 3:
                    search_student()

                case 4:
                    update_student()

                case 5:
                    delete_student()

                case 6:
                    print("Thank You!")
                    break

                case _:
                    print("Invalid Choice!")

        except ValueError:
            print("Please enter numbers only!")
