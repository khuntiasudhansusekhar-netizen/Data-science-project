import numpy as np

def run_matrix_operation(matrix_a, matrix_b=None, operation="transpose", vector_b=None):
    """Executes a linear algebra operation using NumPy and returns JSON-safe results."""
    try:
        A = np.array(matrix_a, dtype=float)
    except Exception as e:
        return {"success": False, "error": f"Invalid Matrix A: {str(e)}"}
        
    shape_a = A.shape
    if len(shape_a) != 2:
        return {"success": False, "error": "Matrix A must be 2-dimensional"}
        
    # Single matrix operations
    if operation == "transpose":
        return {
            "success": True,
            "result": A.T.tolist(),
            "details": f"Transpose computed. Shape changed from {shape_a} to {A.T.shape}."
        }
        
    elif operation == "determinant":
        if shape_a[0] != shape_a[1]:
            return {"success": False, "error": "Determinant requires a square matrix"}
        det = np.linalg.det(A)
        return {
            "success": True,
            "result": float(det),
            "details": f"Determinant of A: {round(det, 4)}"
        }
        
    elif operation == "inverse":
        if shape_a[0] != shape_a[1]:
            return {"success": False, "error": "Inverse requires a square matrix"}
        try:
            inv = np.linalg.inv(A)
            return {
                "success": True,
                "result": inv.tolist(),
                "details": "Matrix Inverse computed successfully."
            }
        except np.linalg.LinAlgError:
            return {"success": False, "error": "Matrix is singular (determinant is 0) and cannot be inverted"}
            
    elif operation == "eigen":
        if shape_a[0] != shape_a[1]:
            return {"success": False, "error": "Eigenvalues/eigenvectors require a square matrix"}
        try:
            eigenvalues, eigenvectors = np.linalg.eig(A)
            # Eigenvalues might be complex, format them cleanly
            evals_list = []
            for val in eigenvalues:
                if np.iscomplex(val):
                    evals_list.append(f"{val.real:+.4f}{val.imag:+.4f}j")
                else:
                    evals_list.append(round(float(val.real), 4))
                    
            evecs_list = []
            for col in eigenvectors.T: # iterate over columns
                col_formatted = []
                for val in col:
                    if np.iscomplex(val):
                        col_formatted.append(f"{val.real:+.4f}{val.imag:+.4f}j")
                    else:
                        col_formatted.append(round(float(val.real), 4))
                evecs_list.append(col_formatted)
                
            return {
                "success": True,
                "result": {
                    "eigenvalues": evals_list,
                    "eigenvectors": evecs_list
                },
                "details": "Eigenvalues and eigenvectors successfully calculated."
            }
        except np.linalg.LinAlgError as e:
            return {"success": False, "error": f"Eigenvalue calculation failed: {str(e)}"}
            
    # Matrix-Matrix operations
    if matrix_b is not None:
        try:
            B = np.array(matrix_b, dtype=float)
        except Exception as e:
            return {"success": False, "error": f"Invalid Matrix B: {str(e)}"}
            
        shape_b = B.shape
        if len(shape_b) != 2:
            return {"success": False, "error": "Matrix B must be 2-dimensional"}
            
        if operation == "add":
            if shape_a != shape_b:
                return {"success": False, "error": f"Dimensions must match for addition. A: {shape_a}, B: {shape_b}"}
            result = A + B
            return {"success": True, "result": result.tolist(), "details": "Matrix Addition completed."}
            
        elif operation == "subtract":
            if shape_a != shape_b:
                return {"success": False, "error": f"Dimensions must match for subtraction. A: {shape_a}, B: {shape_b}"}
            result = A - B
            return {"success": True, "result": result.tolist(), "details": "Matrix Subtraction completed."}
            
        elif operation == "multiply":
            if shape_a[1] != shape_b[0]:
                return {"success": False, "error": f"Columns of A ({shape_a[1]}) must match rows of B ({shape_b[0]}) for multiplication."}
            result = A @ B
            return {"success": True, "result": result.tolist(), "details": "Matrix Multiplication completed."}
            
    # System of Equations solver: Ax = b
    if operation == "solve" and vector_b is not None:
        if shape_a[0] != shape_a[1]:
            return {"success": False, "error": "Solving Ax = b requires square matrix A"}
        try:
            b = np.array(vector_b, dtype=float)
        except Exception as e:
            return {"success": False, "error": f"Invalid Vector b: {str(e)}"}
            
        if b.ndim == 2:
            # Flatten if a 2D column vector was passed
            if b.shape[1] == 1:
                b = b.flatten()
            else:
                return {"success": False, "error": "Vector b must be 1-dimensional or a single column vector"}
        elif b.ndim != 1:
            return {"success": False, "error": "Vector b must be 1-dimensional"}
            
        if shape_a[0] != len(b):
            return {"success": False, "error": f"Vector b length ({len(b)}) must match dimension of matrix A ({shape_a[0]})"}
            
        try:
            x = np.linalg.solve(A, b)
            return {
                "success": True,
                "result": x.tolist(),
                "details": f"System solved successfully. Solution vector x: {[round(float(v), 4) for v in x]}"
            }
        except np.linalg.LinAlgError:
            return {"success": False, "error": "Matrix A is singular or near-singular. The system cannot be solved."}
            
    return {"success": False, "error": f"Invalid or incomplete operation: {operation}"}
