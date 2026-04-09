import sqlite3
import os

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "prisma", "dev.db"))

def inspect_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    print("Inspecting 'Item' table...")
    try:
        cursor.execute("SELECT * FROM Item")
        rows = cursor.fetchall()
        columns = [description[0] for description in cursor.description]
        
        for i, row in enumerate(rows):
            print(f"\nRow {i+1}:")
            for col_name, value in zip(columns, row):
                try:
                    # Try to print and encode to check for bad characters
                    str(value).encode('utf-8')
                    print(f"  {col_name}: {value}")
                except Exception as e:
                    print(f"  {col_name}: [ERROR] Invalid characters found in this field!")
                    
    except Exception as e:
        print(f"Error reading DB: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    inspect_db()
