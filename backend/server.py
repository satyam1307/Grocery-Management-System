from flask import Flask, request, jsonify, send_from_directory
import os
from sql_connection import get_sql_connection
import products_dao
import orders_dao
import uom_dao
import json

BASE_DIR = os.path.abspath(os.path.dirname(__file__))   # this = backend/
UI_DIR = os.path.join(BASE_DIR, "..", "ui")            # one folder up, then ui/

app = Flask(__name__)

connection = get_sql_connection()

# ---------- Serve UI ----------
@app.route('/')
def serve_index():
    return send_from_directory(UI_DIR, 'index.html')

@app.route('/<path:path>')
def serve_ui(path):
    return send_from_directory(UI_DIR, path)

# ---------- APIs ----------
@app.route('/getUOM', methods=['GET'])
def get_uom():
    response = uom_dao.get_uoms(connection)
    response = jsonify(response)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/getProducts', methods=['GET'])
def get_products():
    response = products_dao.get_all_products(connection)
    response = jsonify(response)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/insertProduct', methods=['POST'])
def insert_product():
    request_payload = request.json.get("data")
    product_id = products_dao.insert_new_product(connection, request_payload)
    response = jsonify({'product_id': product_id})
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/deleteProduct', methods=['POST'])
def delete_product_route():
    try:
        data = request.get_json()  # expect JSON body
        product_id = data.get('product_id')

        if not product_id:
            return jsonify({"error": "Product ID required"}), 400

        return_id = products_dao.delete_product(connection, product_id)
        return jsonify({"product_id": return_id}), 200
    except Exception as e:
        print("❌ Delete error:", e)
        return jsonify({"error": str(e)}), 500




@app.route('/getAllOrders', methods=['GET'])
def get_all_orders():
    response = orders_dao.get_all_orders(connection)
    response = jsonify(response)
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

@app.route('/insertOrder', methods=['POST'])
def insert_order():
    request_payload = request.json.get("data")
    order_id = orders_dao.insert_order(connection, request_payload)
    response = jsonify({'order_id': order_id})
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

if __name__ == "__main__":
    print("Starting Python Flask Server For Grocery Store Management System")
    app.run(port=5000, debug=True)
