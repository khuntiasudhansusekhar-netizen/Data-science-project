# from  datetime import datetime
# birth_date = input("Enter your birth date (DD-MM-YYYY):")
# birth = datetime.strptime(birth_date,"%d-%m-%Y")
# today = datetime.now()
# age_years = today.year - birth.year
# if (today.month,today.day)<(birth.month,birth.day):
#     age_years -=1
# age_days = (today - birth).days
# print(f"\nAge in years: {age_years}")
# print(f"Age in days: {age_days}")

from datetime import datetime

birth_date = input("Enter your birth date (DD-MM-YYYY): ")

birth = datetime.strptime(birth_date, "%d-%m-%Y")
today = datetime.now()

years = today.year - birth.year
months = today.month - birth.month
days = today.day - birth.day

if days < 0:
    months -= 1
    days += 30  # Approximation

if months < 0:
    years -= 1
    months += 12

print(f"\nAge: {years} years, {months} months, {days} days")