from flask import Blueprint, request, jsonify
from . import db
from .models import Notification
from flask_jwt_extended import jwt_required
from .utils import get_user_identity

notifications_bp = Blueprint("notifications", __name__)

# get user's notifications
@notifications_bp.route("/", methods=["GET"])
@jwt_required()
def get_notifications():
    identity = get_user_identity()
    notifications = Notification.query.filter_by(user_id=identity.get("userId")).order_by(Notification.date.desc()).all()
    
    result = []
    for notif in notifications:
        result.append({
            "notificationId": notif.notificationId,
            "message": notif.message,
            "date": notif.date.isoformat(),
            "read": notif.read,
            "type": notif.type
        })
    
    return jsonify({"data": result}), 200

# mark notification as read
@notifications_bp.route("/<int:notification_id>/read", methods=["PATCH"])
@jwt_required()
def mark_notification_read(notification_id):
    identity = get_user_identity()
    notification = Notification.query.get_or_404(notification_id)
    
    # Only the notification owner can mark it as read
    if notification.user_id != identity.get("userId"):
        return jsonify({"msg":"Forbidden"}), 403
    
    notification.read = True
    db.session.commit()
    
    return jsonify({"msg":"Notification marked as read"}), 200

# mark all notifications as read
@notifications_bp.route("/mark-all-read", methods=["PATCH"])
@jwt_required()
def mark_all_notifications_read():
    identity = get_user_identity()
    notifications = Notification.query.filter_by(user_id=identity.get("userId"), read=False).all()
    
    for notif in notifications:
        notif.read = True
    
    db.session.commit()
    
    return jsonify({"msg":"All notifications marked as read"}), 200

# get unread notification count
@notifications_bp.route("/unread-count", methods=["GET"])
@jwt_required()
def get_unread_count():
    identity = get_user_identity()
    count = Notification.query.filter_by(user_id=identity.get("userId"), read=False).count()
    
    return jsonify({"count": count}), 200
