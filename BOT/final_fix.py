import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "prisma", "dev.db"))

def final_db_fix():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    print("Applying final fixes to Item table...")
    try:
        cursor.execute("SELECT id, createdAt, updatedAt, name, description FROM Item")
        rows = cursor.fetchall()
        
        for row in rows:
            item_id, created_at, updated_at, name, desc = row
            
            # 1. Normalize dates (add Z)
            new_created = created_at if created_at.endswith('Z') else created_at + 'Z'
            new_updated = updated_at if updated_at.endswith('Z') else updated_at + 'Z'
            
            # 2. Clean strings (remove null bytes or anything else weird)
            clean_name = name.replace('\u0000', '')
            clean_desc = desc.replace('\u0000', '') if desc else desc
            
            print(f"  Row {item_id}:")
            if new_created != created_at:
                print(f"    - Normalizing createdAt: {created_at} -> {new_created}")
            if new_updated != updated_at:
                print(f"    - Normalizing updatedAt: {updated_at} -> {new_updated}")
            
            cursor.execute(
                "UPDATE Item SET createdAt = ?, updatedAt = ?, name = ?, description = ? WHERE id = ?",
                (new_created, new_updated, clean_name, clean_desc, item_id)
            )
        
        conn.commit()
        print("\nFixes applied successfully!")
                    
    except Exception as e:
        print(f"Error during fix: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    final_db_fix()
