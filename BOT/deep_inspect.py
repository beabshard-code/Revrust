import sqlite3
import os
import string

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "prisma", "dev.db"))

def is_printable(s):
    if not isinstance(s, str):
        return True
    return all(c in string.printable or '\u0400' <= c <= '\u04FF' or c in '\n\r\t' for c in s)

def deep_inspect_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print("--- DEEP INSPECTION OF ITEM TABLE ---")
    try:
        cursor.execute("SELECT * FROM Item")
        rows = cursor.fetchall()
        columns = [description[0] for description in cursor.description]
        
        for i, row in enumerate(rows):
            print(f"\nChecking Row {i+1} (ID: {row['id']}):")
            for col in columns:
                val = row[col]
                
                # Check for binary data
                if isinstance(val, (bytes, bytearray)):
                    print(f"  [ALARM] {col} is BINARY DATA!")
                    continue
                
                # Check for nulls in non-optional fields
                # id, name, price, createdAt, updatedAt are mandatory
                if val is None and col in ['id', 'name', 'price', 'createdAt', 'updatedAt']:
                    print(f"  [ALARM] {col} is NULL but mandatory!")
                    continue

                if isinstance(val, str):
                    # Check for non-printable/weird chars
                    if not is_printable(val):
                        print(f"  [ALARM] {col} contains non-printable/weird characters!")
                        # Hex dump of the string
                        print(f"    Value: {val!r}")
                        print(f"    Hex: {val.encode('utf-8').hex()}")
                    
                    # Check date format
                    if col in ['createdAt', 'updatedAt']:
                        if 'T' not in val:
                            print(f"  [WARN] {col} date is not in ISO format: {val}")
                        elif not val.endswith('Z'):
                            print(f"  [INFO] {col} date has no Z (UTC) suffix: {val}")

    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    deep_inspect_db()
