from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
import os
import uuid
from datetime import datetime

from ai_service.extractor import extract_invoice_data

load_dotenv()

app = Flask(__name__)
CORS(app)

# Config
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///invoices.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.getenv('UPLOAD_FOLDER', 'uploads')
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16 * 1024 * 1024))

ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp'}

db = SQLAlchemy(app)

# ========== MODELS ==========
class Invoice(db.Model):
    __tablename__ = 'invoices'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)

    # Extracted data
    vendor_name = db.Column(db.String(255))
    vendor_address = db.Column(db.Text)
    invoice_number = db.Column(db.String(100))
    invoice_date = db.Column(db.Date)
    due_date = db.Column(db.Date)
    total_amount = db.Column(db.Float)
    tax_amount = db.Column(db.Float)
    currency = db.Column(db.String(10), default='USD')

    # Status
    status = db.Column(db.String(50), default='pending')  # pending, paid, overdue

    # Metadata
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'filename': self.filename,
            'original_filename': self.original_filename,
            'vendor_name': self.vendor_name,
            'vendor_address': self.vendor_address,
            'invoice_number': self.invoice_number,
            'invoice_date': self.invoice_date.isoformat() if self.invoice_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'total_amount': self.total_amount,
            'tax_amount': self.tax_amount,
            'currency': self.currency,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

# ========== HELPERS ==========
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ========== ROUTES ==========
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'timestamp': datetime.utcnow().isoformat()})

@app.route('/api/upload', methods=['POST'])
def upload_invoice():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'Empty filename'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': f'Invalid file type. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'}), 400

    # Save file
    original_filename = secure_filename(file.filename)
    file_ext = original_filename.rsplit('.', 1)[1].lower()
    unique_filename = f"{uuid.uuid4().hex}.{file_ext}"
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
    file.save(file_path)

    # Extract data
    try:
        extracted = extract_invoice_data(file_path, file_ext)
    except Exception as e:
        extracted = {
            'vendor_name': None,
            'vendor_address': None,
            'invoice_number': None,
            'invoice_date': None,
            'due_date': None,
            'total_amount': None,
            'tax_amount': None,
            'currency': 'USD',
        }
        print(f"Extraction error: {e}")

    # Parse dates
    def parse_date(date_str):
        if not date_str:
            return None
        for fmt in ['%Y-%m-%d', '%m/%d/%Y', '%d/%m/%Y', '%B %d, %Y', '%b %d, %Y']:
            try:
                return datetime.strptime(date_str, fmt).date()
            except ValueError:
                continue
        return None

    # Create invoice record
    invoice = Invoice(
        filename=unique_filename,
        original_filename=original_filename,
        file_path=file_path,
        vendor_name=extracted.get('vendor_name'),
        vendor_address=extracted.get('vendor_address'),
        invoice_number=extracted.get('invoice_number'),
        invoice_date=parse_date(extracted.get('invoice_date')),
        due_date=parse_date(extracted.get('due_date')),
        total_amount=float(extracted['total_amount']) if extracted.get('total_amount') else None,
        tax_amount=float(extracted['tax_amount']) if extracted.get('tax_amount') else None,
        currency=extracted.get('currency', 'USD'),
    )

    db.session.add(invoice)
    db.session.commit()

    return jsonify({
        'message': 'Invoice uploaded and processed successfully',
        'invoice': invoice.to_dict()
    }), 201

@app.route('/api/invoices', methods=['GET'])
def get_invoices():
    status_filter = request.args.get('status')
    vendor_filter = request.args.get('vendor')

    query = Invoice.query

    if status_filter:
        query = query.filter(Invoice.status == status_filter)
    if vendor_filter:
        query = query.filter(Invoice.vendor_name.ilike(f'%{vendor_filter}%'))

    invoices = query.order_by(Invoice.created_at.desc()).all()
    return jsonify({'invoices': [inv.to_dict() for inv in invoices]})

@app.route('/api/invoices/<invoice_id>', methods=['GET'])
def get_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    return jsonify({'invoice': invoice.to_dict()})

@app.route('/api/invoices/<invoice_id>', methods=['PUT'])
def update_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    data = request.get_json()

    if 'status' in data:
        invoice.status = data['status']
    if 'vendor_name' in data:
        invoice.vendor_name = data['vendor_name']
    if 'total_amount' in data:
        invoice.total_amount = data['total_amount']
    if 'invoice_date' in data:
        invoice.invoice_date = datetime.strptime(data['invoice_date'], '%Y-%m-%d').date() if data['invoice_date'] else None
    if 'due_date' in data:
        invoice.due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date() if data['due_date'] else None

    db.session.commit()
    return jsonify({'message': 'Invoice updated', 'invoice': invoice.to_dict()})

@app.route('/api/invoices/<invoice_id>', methods=['DELETE'])
def delete_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)

    # Delete file
    if os.path.exists(invoice.file_path):
        os.remove(invoice.file_path)

    db.session.delete(invoice)
    db.session.commit()
    return jsonify({'message': 'Invoice deleted'})

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    from sqlalchemy import func, extract

    # Total stats
    total_invoices = Invoice.query.count()
    total_amount = db.session.query(func.sum(Invoice.total_amount)).scalar() or 0
    pending_amount = db.session.query(func.sum(Invoice.total_amount)).filter(Invoice.status == 'pending').scalar() or 0
    paid_amount = db.session.query(func.sum(Invoice.total_amount)).filter(Invoice.status == 'paid').scalar() or 0

    # Monthly breakdown
    monthly_data = db.session.query(
        extract('year', Invoice.invoice_date).label('year'),
        extract('month', Invoice.invoice_date).label('month'),
        func.count(Invoice.id).label('count'),
        func.sum(Invoice.total_amount).label('total')
    ).filter(Invoice.invoice_date != None).group_by('year', 'month').order_by('year', 'month').all()

    monthly = []
    for row in monthly_data:
        month_name = datetime(int(row.year), int(row.month), 1).strftime('%b %Y')
        monthly.append({
            'month': month_name,
            'count': row.count,
            'total': float(row.total) if row.total else 0
        })

    # Vendor breakdown
    vendor_data = db.session.query(
        Invoice.vendor_name,
        func.count(Invoice.id).label('count'),
        func.sum(Invoice.total_amount).label('total')
    ).filter(Invoice.vendor_name != None).group_by(Invoice.vendor_name).order_by(func.sum(Invoice.total_amount).desc()).limit(10).all()

    vendors = []
    for row in vendor_data:
        vendors.append({
            'name': row.vendor_name,
            'count': row.count,
            'total': float(row.total) if row.total else 0
        })

    # Status breakdown
    status_data = db.session.query(
        Invoice.status,
        func.count(Invoice.id).label('count'),
        func.sum(Invoice.total_amount).label('total')
    ).group_by(Invoice.status).all()

    statuses = []
    for row in status_data:
        statuses.append({
            'status': row.status,
            'count': row.count,
            'total': float(row.total) if row.total else 0
        })

    return jsonify({
        'overview': {
            'total_invoices': total_invoices,
            'total_amount': round(total_amount, 2),
            'pending_amount': round(pending_amount, 2),
            'paid_amount': round(paid_amount, 2),
        },
        'monthly': monthly,
        'vendors': vendors,
        'statuses': statuses
    })

@app.route('/api/invoices/<invoice_id>/file', methods=['GET'])
def get_invoice_file(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    from flask import send_file
    return send_file(invoice.file_path, as_attachment=False)

# ========== INIT ==========
with app.app_context():
    db.create_all()
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
