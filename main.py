import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from ariadne import graphql_sync
from flask import request
from models import db
from schema import schema

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-string-change-in-production')
    database_url = os.environ.get('DATABASE_URL', 'sqlite:///project_management.db')
    # Handle PostgreSQL SSL requirements
    if database_url.startswith('postgres://'):
        database_url = database_url.replace('postgres://', 'postgresql://', 1)
    if 'postgresql://' in database_url and 'sslmode' not in database_url:
        database_url += '?sslmode=require'
    app.config['SQLALCHEMY_DATABASE_URI'] = database_url
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Initialize extensions
    db.init_app(app)
    JWTManager(app)
    CORS(app)
    
    # GraphQL endpoint
    @app.route('/graphql', methods=['GET', 'POST'])
    def graphql_server():
        data = request.get_json() if request.method == 'POST' else {'query': request.args.get('query', '')}
        success, result = graphql_sync(
            schema,
            data,
            context_value={'request': request},
            debug=True
        )
        status_code = 200 if success else 400
        return jsonify(result), status_code
    
    # Health check endpoint
    @app.route('/')
    def health_check():
        return jsonify({'status': 'Project Management API is running', 'graphql_endpoint': '/graphql'})
    
    # Create tables
    with app.app_context():
        db.create_all()
        
        # Create default admin user if it doesn't exist
        from models import User, UserRole
        admin_user = User.query.filter_by(email='admin@example.com').first()
        if not admin_user:
            admin_user = User()
            admin_user.email = 'admin@example.com'
            admin_user.username = 'admin'
            admin_user.role = UserRole.ADMIN
            admin_user.set_password('admin123')
            db.session.add(admin_user)
            db.session.commit()
            print("Created default admin user: admin@example.com / admin123")
    
    return app

app = create_app()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3001, debug=True)
