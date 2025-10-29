# generates a simple PDF certificate for a registration using reportlab
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from io import BytesIO
from flask import current_app
import os
from datetime import datetime

def generate_certificate_pdf(registration, participant_name, event_name):
    # registration: Registration model or id
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width/2, height - 200, "Certificate of Participation")
    c.setFont("Helvetica", 16)
    c.drawCentredString(width/2, height - 250, f"This is to certify that")
    c.setFont("Helvetica-Bold", 18)
    c.drawCentredString(width/2, height - 290, participant_name)
    c.setFont("Helvetica", 14)
    c.drawCentredString(width/2, height - 330, f"has participated in")
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(width/2, height - 360, event_name)
    c.setFont("Helvetica", 12)
    c.drawString(100, 100, f"Issued on: {datetime.utcnow().date().isoformat()}")
    c.showPage()
    c.save()
    buffer.seek(0)
    # write to file in data/certificates
    out_dir = os.path.join(os.getcwd(), "data", "certificates")
    os.makedirs(out_dir, exist_ok=True)
    filename = f"certificate_{registration.registrationId}_{participant_name.replace(' ', '_')}.pdf"
    path = os.path.join(out_dir, filename)
    with open(path, "wb") as f:
        f.write(buffer.getvalue())
    buffer.close()
    return path
