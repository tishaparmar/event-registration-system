# scripts/seed_admin.py

from app import create_app, db
from app.models import User

# For hashing password
from passlib.hash import pbkdf2_sha256 as hasher

# Predefined admin credentials
ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "Admin@123"
ADMIN_NAME = "Super Admin"

app = create_app()

with app.app_context():
    # Check if admin already exists
    existing_admin = User.query.filter_by(email=ADMIN_EMAIL).first()
    if existing_admin:
        print(f"Admin already exists: {existing_admin.email}")
    else:
        admin = User(
            name=ADMIN_NAME,
            email=ADMIN_EMAIL,
            role="Admin"
        )
        admin.set_password(ADMIN_PASSWORD)
        db.session.add(admin)
        db.session.commit()
        print(f"Admin created successfully: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
