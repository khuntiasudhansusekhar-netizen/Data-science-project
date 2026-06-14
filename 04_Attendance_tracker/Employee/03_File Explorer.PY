import os

folder = input("Enter Folder Path: ")

files = os.listdir(folder)

print("\nFiles Found:")

for file in files:
    print(file)