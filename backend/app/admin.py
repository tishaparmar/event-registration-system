from flask import Blueprint, request, jsonify
from . import db
from .models import Event, User, Registration, Report
from .schemas import EventSchema
from flask_jwt_extended import jwt_required
from .utils import create_inapp_notification, get_user_identity
import pandas as pd
import os

admin_bp = Blueprint("admin", __name__)
event_schema = EventSchema()


# Check if current user is admin
def admin_required():
    identity = get_user_identity()
    return identity.get("role", "").lower() == "admin"


# GET all users
@admin_bp.route("/users", methods=["GET"])
@jwt_required()
def get_all_users():
    if not admin_required():
        return jsonify({"msg": "Forbidden"}), 403
    users = User.query.all()
    result = [{
        "userId": u.userId,
        "name": u.name,
        "email": u.email,
        "role": u.role,
        "created_at": u.created_at.isoformat()
    } for u in users]
    return jsonify({"data": result}), 200


# GET all events
@admin_bp.route("/events", methods=["GET"])
@jwt_required()
def get_all_events():
    if not admin_required():
        return jsonify({"msg": "Forbidden"}), 403
    events = Event.query.all()
    result = [{
        "eventId": e.eventId,
        "eventName": e.eventName,
        "date": e.date.isoformat(),
        "venue": e.venue,
        "description": e.description,
        "status": e.status,
        "organizerName": e.creator.name,
        "organizerId": e.organizer_id,
        "registrations": len(e.registrations),
        "created_at": e.created_at.isoformat()
    } for e in events]
    return jsonify({"data": result}), 200


# PATCH event status (approve/reject)
@admin_bp.route("/events/<int:event_id>", methods=["PATCH"])
@jwt_required()
def update_event_status(event_id):
    if not admin_required():
        return jsonify({"msg": "Forbidden"}), 403

    data = request.json
    status = data.get("status")
    if status not in ["approved", "rejected"]:
        return jsonify({"msg": "Invalid status"}), 400

    event = Event.query.get_or_404(event_id)
    event.status = status
    db.session.commit()

    # Notify organizer
    if status == "approved":
        create_inapp_notification(event.organizer_id, f"Your event '{event.eventName}' has been approved.")
    else:
        reason = data.get("reason", "Not specified")
        create_inapp_notification(event.organizer_id, f"Your event '{event.eventName}' was rejected. Reason: {reason}")

    return jsonify({"msg": f"Event {status}"}), 200


# Optional: Generate CSV report for an event
@admin_bp.route("/events/<int:event_id>/report", methods=["GET"])
@jwt_required()
def event_report(event_id):
    if not admin_required():
        return jsonify({"msg": "Forbidden"}), 403

    regs = Registration.query.filter_by(event_id=event_id).all()
    rows = [{
        "registrationId": r.registrationId,
        "participant": r.participant.name,
        "email": r.participant.email,
        "status": r.status,
        "attended": r.attended,
        "registered_at": r.created_at
    } for r in regs]

    df = pd.DataFrame(rows)
    out_dir = os.path.join(os.getcwd(), "data", "reports")
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, f"event_{event_id}_report.csv")
    df.to_csv(path, index=False)

    # save report record
    rep = Report(name=f"Event {event_id} report", content_path=path)
    db.session.add(rep)
    db.session.commit()
    return jsonify({"msg": "Report generated", "path": path}), 200
