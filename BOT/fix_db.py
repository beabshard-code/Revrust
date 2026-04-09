import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "prisma", "dev.db"))

def fix_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    print("Fixing timestamps in 'Item' table...")
    try:
        cursor.execute("SELECT id, createdAt, updatedAt FROM Item")
        rows = cursor.fetchall()
        
        for row in rows:
            item_id, created_at, updated_at = row
            
            # Check if createdAt is a timestamp in ms (integer-like)
            try:
                # Try to see if it's a number and longer than 10 digits
                if str(created_at).isdigit() and len(str(created_at)) > 10:
                    dt = datetime.fromtimestamp(int(created_at) / 1000)
                    iso_created = dt.isoformat()
                    print(f"  Converting Row {item_id} createdAt: {created_at} -> {iso_created}")
                    cursor.execute("UPDATE Item SET createdAt = ? WHERE id = ?", (iso_created, item_id))
            except:
                pass
                
            # Check if updatedAt is a timestamp in ms (integer-like)
            try:
                if str(updated_at).isdigit() and len(str(updated_at)) > 10:
                    dt = datetime.fromtimestamp(int(updated_at) / 1000)
                    iso_updated = dt.isoformat()
                    print(f"  Converting Row {item_id} updatedAt: {updated_at} -> {iso_updated}")
                    cursor.execute("UPDATE Item SET updatedAt = ? WHERE id = ?", (iso_updated, item_id))
            except:
                pass
        
        conn.commit()
        print("\nAll timestamps fixed successfully!")
                    
    except Exception as e:
        print(f"Error reading DB: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    fix_db()
