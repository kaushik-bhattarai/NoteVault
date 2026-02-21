import os
import time
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Database configuration
DB_HOST = os.environ.get("DB_HOST", "localhost")
DB_PORT = os.environ.get("DB_PORT", "3306")
DB_NAME = os.environ.get("DB_NAME", "notes_db")
DB_USER = os.environ.get("DB_USER", "notes_user")
DB_PASSWORD = os.environ.get("DB_PASSWORD", "notes_pass")

app.config["SQLALCHEMY_DATABASE_URI"] = (
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


# ── Model ──────────────────────────────────────────────────────────────────────
class Note(db.Model):
    __tablename__ = "notes"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    color = db.Column(db.String(30), default="#ffffff")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "content": self.content,
            "color": self.color,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        }


# ── Wait for DB to be ready ────────────────────────────────────────────────────
def wait_for_db(retries=15, delay=3):
    for attempt in range(retries):
        try:
            with app.app_context():
                db.engine.connect()
            logger.info("Database connection established.")
            return True
        except Exception as e:
            logger.warning(f"DB not ready (attempt {attempt+1}/{retries}): {e}")
            time.sleep(delay)
    return False


# ── Routes ─────────────────────────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "notes-backend"}), 200


@app.route("/api/notes", methods=["GET"])
def get_notes():
    try:
        notes = Note.query.order_by(Note.created_at.desc()).all()
        return jsonify([n.to_dict() for n in notes]), 200
    except Exception as e:
        logger.error(f"Error fetching notes: {e}")
        return jsonify({"error": str(e)}), 500


@app.route("/api/notes", methods=["POST"])
def create_note():
    data = request.get_json()
    if not data or not data.get("title") or not data.get("content"):
        return jsonify({"error": "title and content are required"}), 400
    try:
        note = Note(
            title=data["title"],
            content=data["content"],
            color=data.get("color", "#ffffff"),
        )
        db.session.add(note)
        db.session.commit()
        logger.info(f"Created note id={note.id}")
        return jsonify(note.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating note: {e}")
        return jsonify({"error": str(e)}), 500


@app.route("/api/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    try:
        note = Note.query.get(note_id)
        if not note:
            return jsonify({"error": "Note not found"}), 404
        db.session.delete(note)
        db.session.commit()
        logger.info(f"Deleted note id={note_id}")
        return jsonify({"message": f"Note {note_id} deleted"}), 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deleting note: {e}")
        return jsonify({"error": str(e)}), 500


@app.route("/api/notes/<int:note_id>", methods=["PUT"])
def update_note(note_id):
    data = request.get_json()
    try:
        note = Note.query.get(note_id)
        if not note:
            return jsonify({"error": "Note not found"}), 404
        if "title" in data:
            note.title = data["title"]
        if "content" in data:
            note.content = data["content"]
        if "color" in data:
            note.color = data["color"]
        db.session.commit()
        return jsonify(note.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error updating note: {e}")
        return jsonify({"error": str(e)}), 500


# ── Startup ────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    if wait_for_db():
        with app.app_context():
            db.create_all()
            logger.info("Tables ensured.")
    app.run(host="0.0.0.0", port=5000, debug=False)
