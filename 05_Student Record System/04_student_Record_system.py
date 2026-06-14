import csv

FILE_NAME = "students.csv"

# Create file with header if not exists
try:
    with open(FILE_NAME, "x", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(["ID", "Name", "Marks"])
except FileExistsError:
    pass

while True:
    print("\n========= Student Record System ======")
    print("1. Add Student")
    print("2. View Students")
    print("3. Search Student")
    print("4. Exit")

    try:
        choice = int(input("Enter Choice: "))

        match choice:

            case 1:
                student_id = input("Enter ID: ")
                name = input("Enter Name: ")
                marks = input("Enter Marks: ")

                with open(FILE_NAME, "a", newline="") as file:
                    writer = csv.writer(file)
                    writer.writerow([student_id, name, marks])

                print("Student Added Successfully!")

            case 2:
                with open(FILE_NAME, "r") as file:
                    reader = csv.reader(file)

                    print("\nStudent Records:")
                    for row in reader:
                        print(row)

            case 3:
                search_name = input("Enter Student Name: ")
                found = False

                with open(FILE_NAME, "r") as file:
                    reader = csv.DictReader(file)

                    for row in reader:
                        if row["Name"].lower() == search_name.lower():
                            print("\nRecord Found:")
                            print(f"ID: {row['ID']}")
                            print(f"Name: {row['Name']}")
                            print(f"Marks: {row['Marks']}")
                            found = True
                            break

                if not found:
                    print("Student Not Found")

            case 4:
                print("Thank You!")
                break

            case _:
                print("Invalid Choice")

    except ValueError:
        print("Please enter numbers only!")