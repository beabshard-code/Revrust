import sqlite3
import os
import json
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "prisma", "dev.db"))
ITEMS_JSON_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "items.json"))
DATABASE_URL = os.getenv("DIRECT_URL") # Use DIRECT_URL for migrations/sync

def export_items():
    if not os.path.exists(DB_PATH):
        print(f"SQLite DB not found at {DB_PATH}")
        return
        
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print("Exporting items from SQLite to JSON...")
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

def import_items_to_pg():
    if not os.path.exists(ITEMS_JSON_PATH):
        print(f"File {ITEMS_JSON_PATH} not found! Run export first.")
        return
        
    with open(ITEMS_JSON_PATH, "r", encoding="utf-8") as f:
        items = json.load(f)
        
    if not DATABASE_URL:
        print("DATABASE_URL (DIRECT_URL) not found in .env!")
        return

    print(f"Importing {len(items)} items to PostgreSQL (Supabase)...")
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cursor = conn.cursor()
        
        # Clear existing items and re-insert
        cursor.execute('DELETE FROM "Item"')
        
        for item in items:
            cursor.execute(
                'INSERT INTO "Item" (id, name, description, price, image, "fullImage", command, category, "textStyle", amount, "createdAt", "updatedAt") VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)',
                (
                    item.get('id'),
                    item.get('name'),
                    item.get('description'),
                    item.get('price'),
                    item.get('image'),
                    bool(item.get('fullImage', 0)),
                    item.get('command'),
                    item.get('category'),
                    item.get('textStyle', 'default'),
                    item.get('amount', 1),
                    item.get('createdAt'),
                    item.get('updatedAt')
                )
            )
        
        conn.commit()
        print("Successfully imported items to Supabase!")
    except Exception as e:
        print(f"Error during PostgreSQL import: {e}")
        conn.rollback()
    finally:
        if 'conn' in locals(): conn.close()

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "import":
        import_items_to_pg()
    elif len(sys.argv) > 1 and sys.argv[1] == "export":
        export_items()
    else:
        print("Usage: python sync_items.py export | import")
