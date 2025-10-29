from flask import Blueprint, request, jsonify
from . import db
from .models import Event, User, Registration, Certificate
from flask_jwt_extended import jwt_required, get_jwt_identity
from .utils import create_inapp_notification, get_user_identity
from .certificate import generate_certificate_pdf
from datetime import datetime


events_bp = Blueprint("events", __name__)


# list upcoming events (public)
@events_bp.route("/", methods=["GET"])
def list_events():
    events = Event.query.filter(Event.status!="cancelled").order_by(Event.date).all()
    result = []
    for event in events:
        result.append({
            "eventId": event.eventId,
            "eventName": event.eventName,
            "date": event.date.isoformat() if isinstance(event.date, datetime) else str(event.date),
            "venue": event.venue,
            "description": event.description,
            "status": event.status,
            "registrations": len(event.registrations)
        })
    return jsonify({"data": result}), 200


# get events for current organizer
@events_bp.route("/my-events", methods=["GET"])
@jwt_required()
def my_events():
    identity = get_user_identity()
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    
    if role == "Organizer":
        events = Event.query.filter_by(organizer_id=identity.get("userId")).order_by(Event.date.desc()).all()
    elif role == "Admin":
        events = Event.query.order_by(Event.date.desc()).all()
    else:
        return jsonify({"msg":"Forbidden"}), 403
    
    result = []
    for event in events:
        result.append({
            "eventId": event.eventId,
            "eventName": event.eventName,
            "date": event.date.isoformat() if isinstance(event.date, datetime) else str(event.date),
            "venue": event.venue,
            "description": event.description,
            "status": event.status,
            "registrations": len(event.registrations)
        })
    return jsonify({"data": result}), 200


# organizer creates an event -> status pending and admin must approve
@events_bp.route("/create", methods=["POST"])
@jwt_required()
def create_event():
    try:
        identity = get_user_identity()
        print("DEBUG: Identity received:", identity)
    except Exception as e:
        print("DEBUG: Error getting identity:", str(e))
        return jsonify({"msg": "Authentication error", "error": str(e)}), 422
    
    # Normalize role to handle both cases (Organizer/organizer, Admin/admin, etc)
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    if role not in ("Organizer", "Admin"):
        return jsonify({"msg":"Forbidden"}), 403
    
    data = request.json
    print("Received payload:", data)
    # Validation - required fields
    if not data.get("eventName"):
        return jsonify({"msg":"eventName is required"}), 400
    if not data.get("date"):
        return jsonify({"msg":"date is required"}), 400
    
    # Validate eventName is a string
    if not isinstance(data.get("eventName"), str) or len(data.get("eventName", "").strip()) == 0:
        return jsonify({"msg":"eventName must be a non-empty string"}), 400
    
    # Validate date format
    try:
        dt = datetime.fromisoformat(data["date"])
    except Exception:
        return jsonify({"msg":"Invalid date format. Use ISO format (YYYY-MM-DDTHH:MM:SS)"}), 400
    
    # Create event
    try:
        event = Event(
            eventName=data["eventName"],
            date=dt,
            venue=data.get("venue", ""),
            description=data.get("description", ""),
            organizer_id=identity.get("userId"),
            status="pending"
        )
        db.session.add(event)
        db.session.commit()
        
        # create notification to admin(s)
        create_inapp_notification(user_id=1, message=f"New event '{event.eventName}' created and pending approval.")
        
        return jsonify({"msg":"Event created and pending admin approval", "eventId": event.eventId}), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({"msg": f"Error creating event: {str(e)}"}), 500


# view details
@events_bp.route("/<int:event_id>", methods=["GET"])
def view_event(event_id):
    e = Event.query.get_or_404(event_id)
    return jsonify(e.getDetails()), 200


# organizer updates event — if already approved may re-require approval
@events_bp.route("/<int:event_id>/update", methods=["PUT"])
@jwt_required()
def update_event(event_id):
    identity = get_user_identity()
    e = Event.query.get_or_404(event_id)
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    if identity.get("userId") != e.organizer_id and role != "Admin":
        return jsonify({"msg":"Forbidden"}), 403
    data = request.json
    
    # Handle date conversion if present
    if "date" in data:
        try:
            data["date"] = datetime.fromisoformat(data["date"])
        except Exception:
            return jsonify({"msg":"Invalid date format"}), 400
    
    # Update fields
    if "eventName" in data:
        e.eventName = data["eventName"]
    if "date" in data:
        e.date = data["date"]
    if "venue" in data:
        e.venue = data["venue"]
    if "description" in data:
        e.description = data["description"]
    
    # if event was approved and organizer changed core details, mark pending
    if e.status == "approved":
        e.status = "pending"
    db.session.commit()
    return jsonify({"msg":"Event updated"}), 200


# cancel event
@events_bp.route("/<int:event_id>/cancel", methods=["POST"])
@jwt_required()
def cancel_event(event_id):
    identity = get_user_identity()
    e = Event.query.get_or_404(event_id)
    role = identity.get("role", "").capitalize() if identity.get("role") else ""

    print("DEBUG: JWT User ID:", identity.get("userId"))
    print("DEBUG: Event organizer_id:", e.organizer_id)
    print("DEBUG: Role:", role)

    if int(identity.get("userId")) != e.organizer_id and role != "Admin":
        return jsonify({"msg":"Forbidden"}), 403
    e.status = "cancelled"
    db.session.commit()
    # notify participants
    for r in e.registrations:
        create_inapp_notification(r.participant_id, f"Event '{e.eventName}' has been cancelled.")
    return jsonify({"msg":"Event cancelled"}), 200


# participant registers for event
@events_bp.route("/<int:event_id>/register", methods=["POST"])
@jwt_required()
def register_event(event_id):
    identity = get_user_identity()
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    if role != "Participant":
        return jsonify({"msg":"Only participants can register"}), 403
    e = Event.query.get_or_404(event_id)
    if e.status != "approved":
        return jsonify({"msg":"Event not open for registration"}), 400
    # prevent duplicate
    existing = Registration.query.filter_by(participant_id=identity.get("userId"), event_id=e.eventId).first()
    if existing:
        return jsonify({"msg":"Already registered"}), 400
    reg = Registration(participant_id=identity.get("userId"), event_id=e.eventId, status="Confirmed")
    db.session.add(reg)
    db.session.commit()
    create_inapp_notification(identity.get("userId"), f"Successfully registered for '{e.eventName}'")
    return jsonify({"msg":"Registered", "registrationId": reg.registrationId}), 201


# download certificate (after attended)
@events_bp.route("/registration/<int:reg_id>/certificate", methods=["GET"])
@jwt_required()
def download_certificate(reg_id):
    identity = get_user_identity()
    reg = Registration.query.get_or_404(reg_id)
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    if reg.participant_id != identity.get("userId") and role != "Admin":
        return jsonify({"msg":"Forbidden"}), 403
    if not reg.attended:
        return jsonify({"msg":"Attendance not marked; certificate unavailable"}), 400
    # generate certificate record and PDF
    cert = Certificate(registration_id=reg.registrationId)
    cert.generateCertificate()
    db.session.add(cert)
    db.session.commit()
    participant_name = reg.participant.name
    event_name = reg.event.eventName
    path = generate_certificate_pdf(reg, participant_name, event_name)
    cert.status = "Downloaded"
    db.session.commit()
    return jsonify({"msg":"Certificate generated", "path": path}), 200


# get user's registrations
@events_bp.route("/my-registrations", methods=["GET"])
@jwt_required()
def get_my_registrations():
    identity = get_user_identity()
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    if role != "Participant":
        return jsonify({"msg":"Only participants can view registrations"}), 403
    
    registrations = Registration.query.filter_by(participant_id=identity.get("userId")).all()
    result = []
    for reg in registrations:
        result.append({
            "registrationId": reg.registrationId,
            "eventId": reg.event_id,
            "eventName": reg.event.eventName,
            "eventDate": reg.event.date.isoformat(),
            "eventVenue": reg.event.venue,
            "status": reg.status,
            "attended": reg.attended,
            "registeredAt": reg.created_at.isoformat(),
            "certificateAvailable": reg.attended
        })
    return jsonify({"data": result}), 200


# get event registrants (for organizers)
@events_bp.route("/<int:event_id>/registrants", methods=["GET"])
@jwt_required()
def get_event_registrants(event_id):
    identity = get_user_identity()
    event = Event.query.get_or_404(event_id)
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    
    # Only organizer or admin can view registrants
    if identity.get("userId") != event.organizer_id and role != "Admin":
        return jsonify({"msg":"Forbidden"}), 403
    
    registrations = Registration.query.filter_by(event_id=event_id).all()
    result = []
    for reg in registrations:
        result.append({
            "registrationId": reg.registrationId,
            "participantId": reg.participant_id,
            "participantName": reg.participant.name,
            "participantEmail": reg.participant.email,
            "status": reg.status,
            "attended": reg.attended,
            "registeredAt": reg.created_at.isoformat()
        })
    return jsonify({"data": result}), 200


# mark attendance (for organizers)
@events_bp.route("/registration/<int:reg_id>/attendance", methods=["PATCH"])
@jwt_required()
def mark_attendance(reg_id):
    identity = get_user_identity()
    reg = Registration.query.get_or_404(reg_id)
    event = reg.event
    role = identity.get("role", "").capitalize() if identity.get("role") else ""
    
    # Only organizer or admin can mark attendance
    if identity["userId"] != event.organizer_id and role != "Admin":
        return jsonify({"msg":"Forbidden"}), 403
    
    data = request.json
    attended = data.get("attended", False)
    reg.attended = attended
    db.session.commit()
    
    # Notify participant
    create_inapp_notification(reg.participant_id, f"Your attendance for '{event.eventName}' has been marked.")
    
    return jsonify({"msg":"Attendance updated"}), 200


# get approved events for participants
@events_bp.route("/approved", methods=["GET"])
def get_approved_events():
    events = Event.query.filter_by(status="approved").order_by(Event.date).all()
    result = []
    for event in events:
        result.append({
            "eventId": event.eventId,
            "eventName": event.eventName,
            "date": event.date.isoformat(),
            "venue": event.venue,
            "description": event.description,
            "organizerName": event.creator.name,
            "registrations": len(event.registrations)
        })
    return jsonify({"data": result}), 200
