import os
import json
import re
from PIL import Image
import pytesseract

# Try to import pdf2image, fallback gracefully
try:
    from pdf2image import convert_from_path
    PDF_SUPPORT = True
except ImportError:
    PDF_SUPPORT = False
    print("Warning: pdf2image not installed. PDF support disabled.")

try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False
    print("Warning: openai not installed. AI extraction disabled.")


def extract_text_from_image(image_path):
    """Extract text from image using Tesseract OCR."""
    image = Image.open(image_path)
    text = pytesseract.image_to_string(image)
    return text


def extract_text_from_pdf(pdf_path):
    """Extract text from PDF by converting to images first."""
    if not PDF_SUPPORT:
        return "PDF processing not available. Install poppler and pdf2image."

    images = convert_from_path(pdf_path, dpi=200)
    full_text = ""
    for img in images:
        text = pytesseract.image_to_string(img)
        full_text += text + "\n"
    return full_text


def extract_with_openai(text):
    """Use OpenAI to extract structured data from invoice text."""
    if not OPENAI_AVAILABLE:
        return None

    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key or api_key == 'your_openai_key_here':
        return None

    try:
        client = openai.OpenAI(api_key=api_key)

        prompt = f"""Extract the following information from this invoice text and return ONLY a valid JSON object:
        {{
            "vendor_name": "company name",
            "vendor_address": "full address",
            "invoice_number": "invoice number",
            "invoice_date": "YYYY-MM-DD",
            "due_date": "YYYY-MM-DD",
            "total_amount": "numeric total",
            "tax_amount": "numeric tax",
            "currency": "USD/EUR/etc"
        }}

        If a field is not found, use null.
        Invoice text:
        {text[:4000]}
        """

        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an invoice data extraction assistant. Return only valid JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0
        )

        content = response.choices[0].message.content
        # Extract JSON from response
        json_match = re.search(r'\{.*\}', content, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return json.loads(content)
    except Exception as e:
        print(f"OpenAI extraction failed: {e}")
        return None


def extract_with_regex(text):
    """Fallback regex-based extraction."""
    data = {
        'vendor_name': None,
        'vendor_address': None,
        'invoice_number': None,
        'invoice_date': None,
        'due_date': None,
        'total_amount': None,
        'tax_amount': None,
        'currency': 'USD',
    }

    # Invoice number patterns
    inv_patterns = [
        r'Invoice\s*#?\s*:?\s*([A-Z0-9\-]+)',
        r'Invoice\s*Number\s*:?\s*([A-Z0-9\-]+)',
        r'Inv\s*#?\s*:?\s*([A-Z0-9\-]+)',
        r'Bill\s*#?\s*:?\s*([A-Z0-9\-]+)',
    ]
    for pattern in inv_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            data['invoice_number'] = match.group(1).strip()
            break

    # Amount patterns
    amount_patterns = [
        r'Total\s*[:$]?\s*([0-9,]+\.?[0-9]*)',
        r'Amount\s*Due\s*[:$]?\s*([0-9,]+\.?[0-9]*)',
        r'Grand\s*Total\s*[:$]?\s*([0-9,]+\.?[0-9]*)',
        r'Balance\s*Due\s*[:$]?\s*([0-9,]+\.?[0-9]*)',
    ]
    for pattern in amount_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            amount_str = match.group(1).replace(',', '')
            try:
                data['total_amount'] = float(amount_str)
                break
            except ValueError:
                continue

    # Tax amount
    tax_match = re.search(r'Tax\s*[:$]?\s*([0-9,]+\.?[0-9]*)', text, re.IGNORECASE)
    if tax_match:
        try:
            data['tax_amount'] = float(tax_match.group(1).replace(',', ''))
        except ValueError:
            pass

    # Date patterns
    date_patterns = [
        r'Invoice\s*Date\s*:?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
        r'Date\s*:?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
        r'(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4}',
    ]
    dates_found = re.findall(r'(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}', text, re.IGNORECASE)

    if dates_found:
        data['invoice_date'] = dates_found[0]
    if len(dates_found) > 1:
        data['due_date'] = dates_found[1]

    # Vendor name (first line or company pattern)
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    if lines:
        # Skip common headers
        for line in lines[:10]:
            if any(word in line.lower() for word in ['invoice', 'bill', 'receipt', 'date', 'amount']):
                continue
            if len(line) > 3 and not line.startswith('0') and not line.startswith('$'):
                data['vendor_name'] = line
                break

    # Currency detection
    if '$' in text:
        data['currency'] = 'USD'
    elif '€' in text:
        data['currency'] = 'EUR'
    elif '£' in text:
        data['currency'] = 'GBP'
    elif 'INR' in text or '₹' in text:
        data['currency'] = 'INR'

    return data


def extract_invoice_data(file_path, file_ext):
    """Main extraction function."""
    # Extract text based on file type
    if file_ext in ['pdf']:
        text = extract_text_from_pdf(file_path)
    else:
        text = extract_text_from_image(file_path)

    print(f"Extracted text (first 500 chars): {text[:500]}")

    # Try OpenAI first
    data = extract_with_openai(text)

    # Fallback to regex
    if not data:
        data = extract_with_regex(text)

    return data
