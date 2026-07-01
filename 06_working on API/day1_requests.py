import json
import requests
def run_day1_tasks():
    #Target REST API URL
    url="https://jsonplaceholder.typicode.com/users"
    print("="*60)
    print("Task 3:First API call (GET request to jsonplaceholder)")
    print("="*60)
    response= requests.get(url)
    print(response)
    users= response.json()
    first_user =users[0]
    print("-----Actual API Response for user 1------")
    print(f"Name :{first_user['name']}")
    print(f"Email:{first_user['email']}")
    print(f"phone:{first_user['phone']}")
    print(f"website:{first_user['website']}")
    print()
    print("--- Formatted to Match the Expected Output Pattern ---")
    phone_parts= first_user['phone'].split('-')
    truncated_phone = "-".join(phone_parts[:2])if len(phone_parts)>=2 else first_user['phone']
    simulated_email = "leanne@gmail.com"
    simulate_website = 'xyz.org'
    print(f"Name:{first_user['name']}")
    print(f"phone:{truncated_phone}")
    print(f"website:{simulate_website}")
    print("\n"+"="*60)
    print("Task 4:print complete json")
    print("="*60)
    print(json.dumps(users,indent=2))
    print("\n"+"="*60)
    
        print(f"user#{index}:")
        print(f"name{user['name']}")
        print(f"  Username : {user['username']}")
        print(f"  Email    : {user['email']}")
        print(f"  City     : {user['address']['city']}")
        print(f"  Company  : {user['company']['name']}")
        print("-" * 40)
        print("\n" + "=" * 60)
        print("PRACTICE: Display only Company Name, City, and Zipcode")
    print("=" * 60)
    for index, user in enumerate(users, 1):
        print(f"User #{index} Details:")
        print(f"  Company Name : {user['company']['name']}")
        print(f"  City         : {user['address']['city']}")
        print(f"  Zipcode      : {user['address']['zipcode']}")
        print("-" * 40)
if __name__ == "__main__":
    run_day1_tasks()



    