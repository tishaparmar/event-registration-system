from flask import Blueprint, request, jsonify
from . import db
from .models import User, Registration, Notification
from .schemas import UserSchema, NotificationSchema
from flask_jwt_extended import jwt_required
from .utils import create_inapp_notification, get_user_identity

class UserType(Enum):
    PARTICIPANT = "Participant"
    ORGANIZER = "Organizer"
    ADMIN = "Admin"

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

users_bp = Blueprint("users", __name__)
user_schema = UserSchema()
notif_schema = NotificationSchema()

@users_bp.route("/me", methods=["GET"])
@jwt_required()
def my_profile():
    identity = get_user_identity()
    u = User.query.get_or_404(identity.get("userId"))
    return user_schema.dump(u), 200

@users_bp.route("/notifications", methods=["GET"])
@jwt_required()
def my_notifications():
    identity = get_user_identity()
    notifs = Notification.query.filter_by(user_id=identity.get("userId")).order_by(Notification.date.desc()).all()
    return notif_schema.dump(notifs, many=True), 200

# mark notification read
@users_bp.route("/notifications/<int:notif_id>/read", methods=["POST"])
@jwt_required()
def mark_read(notif_id):
    identity = get_user_identity()
    n = Notification.query.get_or_404(notif_id)
    if n.user_id != identity.get("userId"):
        return jsonify({"msg":"Forbidden"}), 403
    n.read = True
    db.session.commit()
    return jsonify({"msg":"Marked read"}), 200
