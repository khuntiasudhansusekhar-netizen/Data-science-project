import csv
with open("students.csv","w",newline="") as file:
    writer = csv.writer(file)

    #Header 
    writer.writerow(["ID","Name","Marks"])

    #Data
    writer.writerow([1,"Alice",85])
    writer.writerow([2,"priya",90])
    writer.writerow([3,"Amit",78])
print("CSV file created successfully! ")