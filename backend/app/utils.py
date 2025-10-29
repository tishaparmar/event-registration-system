from flask import current_app
from . import mail
from flask_mail import Message
import random
import json
from . import db
from .models import Notification

def get_user_identity():
    """Helper to safely get JWT identity as dict"""
    from flask_jwt_extended import get_jwt, get_jwt_identity
    
    try:
        # Get userId from identity (will be a string from JWT)
        user_id_str = get_jwt_identity()
        
        # Convert to int for database queries
        try:
            user_id = int(user_id_str)
        except (ValueError, TypeError):
            user_id = user_id_str
        
        # Get role from additional claims
        claims = get_jwt()
        role = claims.get("role", "Participant")  # Default to Participant if not set
        
        return {"userId": user_id, "role": role}
    except Exception as e:
        print(f"Error in get_user_identity: {e}")
        # Try to get basic identity
        try:
            user_id_str = get_jwt_identity()
            user_id = int(user_id_str) if isinstance(user_id_str, (str, int)) else user_id_str
            return {"userId": user_id, "role": "Participant"}
        except Exception as e2:
            print(f"Error in fallback: {e2}")
            raise

def send_email(subject, recipients, body):
    msg = Message(subject=subject, recipients=[recipients], body=body, sender=current_app.config.get("FROM_EMAIL"))
    mail.send(msg)

# generate 6-digit OTP
def generate_otp():
    return f"{random.randint(100000, 999999)}"

def create_inapp_notification(user_id, message, notif_type="Portal"):
    n = Notification(user_id=user_id, message=message, type=notif_type)
    db.session.add(n)
    db.session.commit()
    return n
