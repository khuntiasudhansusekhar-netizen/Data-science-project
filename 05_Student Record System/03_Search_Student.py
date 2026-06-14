import csv
student_name = input("Enter Studetn Name:")

found = False
with open('students.csv','r') as file:
    reader = csv.reader(file)

    for row in reader:
        if row[1].lower() == student_name.lower():
            print(f"\nStudnet Record:")
            print(row)
            found = True
            break
    if not found:
        print("studnet Not Found")