import os

accounts = []
transactions = []

# Load accounts from file
def load_accounts():
    if os.path.exists("accounts.txt"):
        with open("accounts.txt", "r") as file:
            for line in file:
                data = line.strip().split(",")

                if len(data) == 3:
                    accounts.append({
                        "acc_no": data[0],
                        "name": data[1],
                        "balance": float(data[2])
                    })

# Save accounts to file
def save_accounts():
    with open("accounts.txt", "w") as file:
        for acc in accounts:
            file.write(
                f"{acc['acc_no']},{acc['name']},{acc['balance']}\n"
            )

# Save transaction
def save_transaction(acc_no, trans_type, amount):
    with open("transactions.txt", "a") as file:
        file.write(f"{acc_no},{trans_type},{amount}\n")

# Create account
def create_account():
    acc_no = input("Enter Account Number: ")
    name = input("Enter Customer Name: ")

    try:
        balance = float(input("Enter Initial Deposit: "))
    except ValueError:
        print("Invalid Amount")
        return

    account = {
        "acc_no": acc_no,
        "name": name,
        "balance": balance
    }

    accounts.append(account)
    save_accounts()

    print("Account Created Successfully!")

# Deposit money
def deposit():
    acc_no = input("Enter Account Number: ")

    for acc in accounts:
        if acc["acc_no"] == acc_no:

            try:
                amount = float(input("Enter Amount: "))
            except ValueError:
                print("Invalid Amount")
                return

            acc["balance"] += amount

            save_accounts()
            save_transaction(acc_no, "Deposit", amount)

            print("Deposit Successful")
            return

    print("Account Not Found")

# Withdraw money
def withdraw():
    acc_no = input("Enter Account Number: ")

    for acc in accounts:
        if acc["acc_no"] == acc_no:

            try:
                amount = float(input("Enter Amount: "))
            except ValueError:
                print("Invalid Amount")
                return

            if acc["balance"] >= amount:

                acc["balance"] -= amount

                save_accounts()
                save_transaction(acc_no, "Withdraw", amount)

                print("Withdrawal Successful")

            else:
                print("Insufficient Balance")

            return

    print("Account Not Found")

# Check balance
def check_balance():
    acc_no = input("Enter Account Number: ")

    for acc in accounts:
        if acc["acc_no"] == acc_no:
            print(f"Current Balance = ₹{acc['balance']}")
            return

    print("Account Not Found")

# Transfer money
def transfer_money():

    sender = input("Sender Account Number: ")
    receiver = input("Receiver Account Number: ")

    sender_acc = None
    receiver_acc = None

    for acc in accounts:
        if acc["acc_no"] == sender:
            sender_acc = acc

        if acc["acc_no"] == receiver:
            receiver_acc = acc

    if sender_acc and receiver_acc:

        try:
            amount = float(input("Enter Amount: "))
        except ValueError:
            print("Invalid Amount")
            return

        if sender_acc["balance"] >= amount:

            sender_acc["balance"] -= amount
            receiver_acc["balance"] += amount

            save_accounts()

            save_transaction(sender, "Transfer Sent", amount)
            save_transaction(receiver, "Transfer Received", amount)

            print("Transfer Successful")

        else:
            print("Insufficient Balance")

    else:
        print("Account Not Found")

# Mini statement
def mini_statement():

    acc_no = input("Enter Account Number: ")

    if not os.path.exists("transactions.txt"):
        print("No Transactions Found")
        return

    print("\n----- MINI STATEMENT -----")

    with open("transactions.txt", "r") as file:

        found = False

        for line in file:

            data = line.strip().split(",")

            if data[0] == acc_no:
                print(
                    f"Type: {data[1]} | Amount: ₹{data[2]}"
                )
                found = True

        if not found:
            print("No Transactions Found")

# Main program
load_accounts()

while True:

    print("\n===== BANKING MANAGEMENT SYSTEM =====")
    print("1. Create Account")
    print("2. Deposit")
    print("3. Withdraw")
    print("4. Check Balance")
    print("5. Transfer Money")
    print("6. Mini Statement")
    print("7. Exit")

    try:
        choice = int(input("Enter Choice: "))

        if choice == 1:
            create_account()

        elif choice == 2:
            deposit()

        elif choice == 3:
            withdraw()

        elif choice == 4:
            check_balance()

        elif choice == 5:
            transfer_money()

        elif choice == 6:
            mini_statement()

        elif choice == 7:
            print("Thank You!")
            break

        else:
            print("Invalid Choice")

    except ValueError:
        print("Please Enter Numbers Only")