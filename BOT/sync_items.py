import sqlite3
import os
import json

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "prisma", "dev.db"))
ITEMS_JSON_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "items.json"))

def export_items():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print("Exporting items to JSON...")
    try:
        cursor.execute("SELECT * FROM Item")
        rows = cursor.fetchall()
        
        items = []
        for row in rows:
            items.append(dict(row))
            
        with open(ITEMS_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(items, f, indent=4, ensure_ascii=False)
            
        print(f"Successfully exported {len(items)} items to {ITEMS_JSON_PATH}")
                    
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()

def import_items():
    if not os.path.exists(ITEMS_JSON_PATH):
        print(f"File {ITEMS_JSON_PATH} not found!")
        return
        
    with open(ITEMS_JSON_PATH, "r", encoding="utf-8") as f:
        items = json.load(f)
        
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    print(f"Importing {len(items)} items to DB...")
    try:
        # Clear existing items and re-insert
        # Caution: This is a full sync, it will replace everything in the Item table
        cursor.execute("DELETE FROM Item")
        
        for item in items:
            created_at = item.get('createdAt')
            updated_at = item.get('updatedAt')
            
            # Ensure Z suffix for Prisma
            if created_at and not created_at.endswith('Z'): created_at += 'Z'
            if updated_at and not updated_at.endswith('Z'): updated_at += 'Z'

            cursor.execute(
                "INSERT INTO Item (id, name, description, price, image, fullImage, command, category, textStyle, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    item.get('id'),
                    item.get('name'),
                    item.get('description'),
                    item.get('price'),
                    item.get('image'),
                    item.get('fullImage', 0),
                    item.get('command'),
                    item.get('category'),
                    item.get('textStyle', 'default'),
                    created_at,
                    updated_at
                )
            )
        
        conn.commit()
        print("Successfully imported items and synced database!")
    except Exception as e:
        print(f"Error during import: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    # If called without arguments, export by default
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "import":
        import_items()
    else:
        export_items()
