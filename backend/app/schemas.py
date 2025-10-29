from marshmallow_sqlalchemy import SQLAlchemyAutoSchema
from marshmallow import fields, validates, ValidationError
from .models import User, Event, Registration, Notification, Certificate
from . import db


class UserSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = User
        load_instance = True
        include_fk = True
        sqla_session = db.session
        exclude = ("password_hash",)


class EventSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = Event
        load_instance = True
        include_fk = True
        sqla_session = db.session
        # ✅ ADD THIS: Only allow specific fields
        fields = ("eventId", "eventName", "date", "venue", "description", "status", "organizer_id")
    
    # ✅ ADD THIS: Make eventName required and must be string
    eventName = fields.String(required=True, error_messages={"required": "Event name is required"})
    date = fields.DateTime(required=True, error_messages={"required": "Date is required"})
    venue = fields.String(allow_none=True)
    description = fields.String(allow_none=True)
    
    @validates('eventName')
    def validate_event_name(self, value):
        if not isinstance(value, str) or len(value.strip()) == 0:
            raise ValidationError("Event name must be a non-empty string")


class RegistrationSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = Registration
        load_instance = True
        include_fk = True
        sqla_session = db.session


class NotificationSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = Notification
        load_instance = True
        include_fk = True
        sqla_session = db.session
