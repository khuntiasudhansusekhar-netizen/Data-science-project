import math
print("1. Area of circle")
print("2. Area of rectangle")
print("3. Area of triangle")
choice   = float(input("Enter your choice:"))
match choice:
    case 1:
        radius = float(input("Enter the radius of the circle:"))
        area = math.pi * radius ** 2
        print("Area of the circle is:", area)
    case 2:
        length = float(input("Enter the length of the rectangle:"))
        width = float(input("Enter the width of the rectangle:"))
        area = length * width
        print("Area of the rectangle is:", area)
    case 3:
        base = float(input("Enter the base of the triangle:"))
        height = float(input("Enter the height of the triangle:"))
        area = 0.5 * base * height
        print("Area of the triangle is:", area)
    case _:
        print("Invalid choice")
        