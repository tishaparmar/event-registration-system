from . import db
from datetime import datetime
from passlib.hash import pbkdf2_sha256 as hasher
from enum import Enum

class UserType(Enum):
    PARTICIPANT = "Participant"
    ORGANIZER = "Organizer"
    ADMIN = "Admin"

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # "admin", "participant", "organizer"

class Event(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'))
    
class User(db.Model):
    __tablename__ = "users"
    userId = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default=UserType.PARTICIPANT.value)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # relationships
    events = db.relationship("Event", backref="creator", lazy=True)
    notifications = db.relationship("Notification", backref="user", lazy=True)
    registrations = db.relationship("Registration", backref="participant", lazy=True)

    def set_password(self, password):
        self.password_hash = hasher.hash(password)

    def verify_password(self, password):
        return hasher.verify(password, self.password_hash)

    def login(self):
        # simple wrapper; real auth handled elsewhere
        return True

    def logout(self):
        return True

class Event(db.Model):
    __tablename__ = "events"
    eventId = db.Column(db.Integer, primary_key=True)
    eventName = db.Column(db.String(200), nullable=False)
    date = db.Column(db.DateTime, nullable=False)
    venue = db.Column(db.String(200))
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default="pending")  # pending, approved, active, cancelled
    organizer_id = db.Column(db.Integer, db.ForeignKey("users.userId"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    registrations = db.relationship("Registration", backref="event", lazy=True)

    def getDetails(self):
        return {
            "id": self.eventId,
            "name": self.eventName,
            "date": self.date.isoformat(),
            "venue": self.venue,
            "description": self.description,
            "status": self.status
        }

    def updateDetails(self, **kwargs):
        for k, v in kwargs.items():
            if hasattr(self, k):
                setattr(self, k, v)
        return True

class Registration(db.Model):
    __tablename__ = "registrations"
    registrationId = db.Column(db.Integer, primary_key=True)
    participant_id = db.Column(db.Integer, db.ForeignKey("users.userId"), nullable=False)
    event_id = db.Column(db.Integer, db.ForeignKey("events.eventId"), nullable=False)
    status = db.Column(db.String(20), default="Pending")  # Pending/Confirmed/Cancelled
    attended = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def confirmRegistration(self):
        self.status = "Confirmed"
        return True

    def cancelRegistration(self):
        self.status = "Cancelled"
        return True

class Certificate(db.Model):
    __tablename__ = "certificates"
    certificateId = db.Column(db.Integer, primary_key=True)
    registration_id = db.Column(db.Integer, db.ForeignKey("registrations.registrationId"), nullable=False)
    issueDate = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default="Not Issued")  # Not Issued / Issued / Downloaded

    def generateCertificate(self):
        self.status = "Issued"
        return True

class Notification(db.Model):
    __tablename__ = "notifications"
    notificationId = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.userId"), nullable=False)
    message = db.Column(db.String(500))
    date = db.Column(db.DateTime, default=datetime.utcnow)
    read = db.Column(db.Boolean, default=False)
    type = db.Column(db.String(50), default="Email/Portal")

    def sendNotification(self):
        # sending handled in utils; this is DB record creator wrapper
        return True

class Report(db.Model):
    __tablename__ = "reports"
    reportId = db.Column(db.Integer, primary_key=True)
    generatedDate = db.Column(db.DateTime, default=datetime.utcnow)
    name = db.Column(db.String(200))
    content_path = db.Column(db.String(400))
