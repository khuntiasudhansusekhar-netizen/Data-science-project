from datetime import datetime
name = input("Enter your name: ")
login_time = datetime.now()
input("\npress Enter when student logs out")
logout_time = datetime.now()
durtion = logout_time - login_time
print("\n=======Attendance Report=======")
print("studnent Name",name)
print("Login Time",login_time.strftime("%d-%m-%y %H:%M:%S"))
print("logout Time",logout_time.strftime("%d-%m-%y %H:%M:%S"))
print("Duration",durtion)


    