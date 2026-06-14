import shutil

source = input("Enter Source File Path: ")
destination = input("Enter Backup Folder Path: ")

shutil.copy(source, destination)

print("Backup Completed Successfully")