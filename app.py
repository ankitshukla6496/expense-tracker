from flask import Flask, request, jsonify, render_template
import sqlite3
import os

app = Flask(__name__)
DB_PATH = os.environ.get('DB_PATH', 'expenses.db')

CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Entertainment', 'Shopping', 'Other']


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS expenses (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            title       TEXT    NOT NULL,
            amount      REAL    NOT NULL,
            category    TEXT    NOT NULL,
            note        TEXT,
            date        TEXT    NOT NULL,
            created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()


# ── Serve UI ──────────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')


# ── REST API ──────────────────────────────────────────────────────────────────

@app.route('/api/expenses', methods=['GET'])
def get_expenses():
    category = request.args.get('category')
    conn = get_db()

    if category and category != 'all':
        rows = conn.execute(
            'SELECT * FROM expenses WHERE category = ? ORDER BY date DESC, created_at DESC',
            (category,)
        ).fetchall()
    else:
        rows = conn.execute(
            'SELECT * FROM expenses ORDER BY date DESC, created_at DESC'
        ).fetchall()

    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route('/api/expenses', methods=['POST'])
def create_expense():
    data = request.get_json()

    if not data or not data.get('title') or not data.get('amount') or not data.get('date'):
        return jsonify({'error': 'title, amount and date are required'}), 400
    if data['category'] not in CATEGORIES:
        return jsonify({'error': f'category must be one of {CATEGORIES}'}), 400

    conn = get_db()
    cursor = conn.execute(
        'INSERT INTO expenses (title, amount, category, note, date) VALUES (?, ?, ?, ?, ?)',
        (
            data['title'].strip(),
            round(float(data['amount']), 2),
            data['category'],
            data.get('note', '').strip(),
            data['date'],
        )
    )
    conn.commit()
    task_id = cursor.lastrowid
    conn.close()
    return jsonify({'id': task_id, 'message': 'Expense added'}), 201


@app.route('/api/expenses/<int:expense_id>', methods=['DELETE'])
def delete_expense(expense_id):
    conn = get_db()
    conn.execute('DELETE FROM expenses WHERE id = ?', (expense_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Expense deleted'})


# ── Summary (SQL aggregation) ─────────────────────────────────────────────────

@app.route('/api/summary', methods=['GET'])
def get_summary():
    conn = get_db()

    total = conn.execute('SELECT COALESCE(SUM(amount), 0) AS total FROM expenses').fetchone()['total']

    by_category = conn.execute('''
        SELECT   category,
                 COUNT(*)        AS count,
                 SUM(amount)     AS total,
                 AVG(amount)     AS avg
        FROM     expenses
        GROUP BY category
        ORDER BY total DESC
    ''').fetchall()

    conn.close()
    return jsonify({
        'grand_total': round(total, 2),
        'by_category': [dict(r) for r in by_category],
    })


@app.route('/api/categories', methods=['GET'])
def get_categories():
    return jsonify(CATEGORIES)


if __name__ == '__main__':
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=os.environ.get('FLASK_DEBUG', 'false').lower() == 'true')
