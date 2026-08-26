import sys, os, json
sys.path.insert(0, os.getcwd())

from app.services.firebase_service import get_firestore

def main():
    db = get_firestore()
    with open('case_dump.json', 'r') as f:
        data = json.load(f)
    
    db.collection('cases').document('case-001').set(data)
    print("Seeded case-001 into Firestore.")

if __name__ == '__main__':
    main()
