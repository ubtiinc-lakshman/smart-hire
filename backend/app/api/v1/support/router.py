# app/api/v1/support/router.py
from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel
 
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
 
router = APIRouter(
    prefix="/support",
    tags=["support"],
)
 
# ---------- Request body ----------
 
class SupportEmailRequest(BaseModel):
    subject: str
    description: str
    # if later you want to capture user email:
    # email: str | None = None
 
 
# ---------- Low-level email sender (reused) ----------
 
def _send_email(to: str, subject: str, html: str) -> None:
    FROM = "balaji.kr@ubtiinc.com"  # what user will see as sender
 
    # ⚠️ move these to environment variables in real life
    SMTP_USER = "uiap8283@gmail.com"
    SMTP_PASS = "plys eper zrqi kfvw"  # Gmail app password
 
    msg = MIMEMultipart()
    msg["From"] = FROM
    msg["To"] = to
    msg["Subject"] = subject
    msg.attach(MIMEText(html, "html"))
 
    server = smtplib.SMTP("smtp.gmail.com", 587)
    server.starttls()
    server.login(SMTP_USER, SMTP_PASS)
    server.sendmail(FROM, to, msg.as_string())
    server.quit()
 
 
# ---------- API endpoint: called by React ----------
 
@router.post("/send-email")
async def send_support_email(
    payload: SupportEmailRequest,
    background_tasks: BackgroundTasks,
):
    if not payload.subject.strip() or not payload.description.strip():
        raise HTTPException(status_code=400, detail="Subject and description are required")
 
    # simple HTML body – you can style this more if you like
    description_html = payload.description.replace("\n", "<br>")
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>New Support Ticket Submitted</h2>
      <p><strong>Subject:</strong> {payload.subject}</p>
      <p><strong>Description:</strong><br>{description_html}</p>
    </div>
    """
 
    # Email will go to your support mailbox
    SUPPORT_INBOX = "balaji.kr@ubtiinc.com"
 
    background_tasks.add_task(
        _send_email,
        SUPPORT_INBOX,
        f"[Support Ticket] {payload.subject}",
        html,
    )
 
    return {"detail": "Support ticket email queued"}