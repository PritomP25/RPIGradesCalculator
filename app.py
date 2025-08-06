from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///grades.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Set up database model
class Base(DeclarativeBase):
    pass

db = SQLAlchemy(model_class=Base)
db.init_app(app)

class GradeEntry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    subject = db.Column(db.String(50))
    weight = db.Column(db.Float)
    score = db.Column(db.Float)
    grade = db.Column(db.Float)

    def to_dict(self):
        return {
            "id": self.id,
            "subject": self.subject,
            "weight": self.weight,
            "score": self.score,
            "grade": self.grade
        }

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/submit", methods=["POST"])
def submit_grades():
    data = request.get_json()

    # 1. Delete all existing grade entries
    GradeEntry.query.delete()
    db.session.commit()

    # 2. Add new entries
    for row in data:
        entry = GradeEntry(
            subject=row["subject"],
            weight=row["weight"],
            score=row["score"],
            grade=row["grade"]
        )
        db.session.add(entry)

    db.session.commit()
    return jsonify({"message": "Grades submitted and old entries overwritten successfully."})


@app.route("/grades")
def get_grades():
    all_entries = GradeEntry.query.all()
    return jsonify([entry.to_dict() for entry in all_entries])

# Initialize DB if it doesn't exist
with app.app_context():
    if not os.path.exists("grades.db"):
        db.create_all()

if __name__ == "__main__":
    app.run(debug=True)
